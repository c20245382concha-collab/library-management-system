<?php

namespace App\Services;

use App\Models\Book;
use App\Models\BorrowingRequest;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class BorrowingRequestService
{
    public function getAll(
        int $perPage = 12,
        ?string $search = null
    ): LengthAwarePaginator {
        $search = $search !== null ? trim($search) : null;

        return BorrowingRequest::query()
            ->with([
                'user',
                'approver',
                'items.book.author',
                'items.book.publisher',
            ])
            ->when($search, function ($query, $search) {
                $like = '%'.mb_strtolower($search).'%';

                $query->where(function ($query) use ($search, $like) {
                    $query->whereHas('user', function ($query) use ($like) {
                        $query->whereRaw('LOWER(name) LIKE ?', [$like])
                            ->orWhereRaw('LOWER(email) LIKE ?', [$like]);
                    })
                        ->orWhereHas('items.book', function ($query) use ($like) {
                            $query->whereRaw('LOWER(title) LIKE ?', [$like])
                                ->orWhereRaw('LOWER(isbn) LIKE ?', [$like]);
                        })
                        ->orWhereRaw('LOWER(status) LIKE ?', [$like]);

                    if (ctype_digit($search)) {
                        $query->orWhere('id', (int) $search);
                    }
                });
            })
            ->latest('requested_at')
            ->paginate($perPage)
            ->withQueryString();
    }

    public function getUserRequests(
        int $userId,
        int $perPage = 12
    ): LengthAwarePaginator {
        return BorrowingRequest::query()
            ->with([
                'items.book.author',
                'items.book.publisher',
            ])
            ->where('user_id', $userId)
            ->latest('requested_at')
            ->paginate($perPage)
            ->withQueryString();
    }

    /**
     * Submit one grouped borrowing request.
     */
    public function submit(int $userId, array $data): BorrowingRequest
    {
        return DB::transaction(function () use ($userId, $data) {
            $items = collect($data['items'] ?? [])
                ->groupBy('book_id')
                ->map(function ($group) {
                    return [
                        'book_id' => (int) $group->first()['book_id'],
                        'quantity' => (int) $group->sum('quantity'),
                    ];
                })
                ->values();

            if ($items->isEmpty()) {
                throw ValidationException::withMessages([
                    'items' => 'Your cart is empty.',
                ]);
            }

            $bookIds = $items->pluck('book_id')
                ->unique()
                ->sort()
                ->values();

            $books = Book::query()
                ->whereIn('id', $bookIds)
                ->orderBy('id')
                ->lockForUpdate()
                ->get()
                ->keyBy('id');

            if ($books->count() !== $bookIds->count()) {
                throw ValidationException::withMessages([
                    'items' => 'One or more selected books no longer exist.',
                ]);
            }

            foreach ($items as $item) {
                $book = $books->get($item['book_id']);

                if ($item['quantity'] < 1) {
                    throw ValidationException::withMessages([
                        'items' => 'Book quantities must be at least 1.',
                    ]);
                }

                if ($book->available_copies < $item['quantity']) {
                    throw ValidationException::withMessages([
                        'items' => "Not enough available copies for {$book->title}.",
                    ]);
                }

                $existingRequest = BorrowingRequest::query()
                    ->where('user_id', $userId)
                    ->whereIn('status', ['pending', 'approved', 'borrowed'])
                    ->whereHas('items', function ($query) use ($book) {
                        $query->where('book_id', $book->id);
                    })
                    ->exists();

                if ($existingRequest) {
                    throw ValidationException::withMessages([
                        'items' => "You already have an active request for {$book->title}.",
                    ]);
                }
            }

            $request = BorrowingRequest::create([
                'user_id' => $userId,
                'status' => 'pending',
                'requested_at' => now(),
            ]);

            foreach ($items as $item) {
                $request->items()->create($item);
            }

            return $request->load([
                'user',
                'items.book',
            ]);
        });
    }

    /**
     * Cancel a member's own pending borrowing request.
     */
    public function cancel(
        BorrowingRequest $request,
        int $userId
    ): BorrowingRequest {
        return DB::transaction(function () use ($request, $userId) {
            $request = BorrowingRequest::query()
                ->lockForUpdate()
                ->findOrFail($request->id);

            if ($request->user_id !== $userId) {
                throw ValidationException::withMessages([
                    'request' => 'You are not authorized to cancel this request.',
                ]);
            }

            if ($request->status !== 'pending') {
                throw ValidationException::withMessages([
                    'status' => 'Only pending requests can be cancelled.',
                ]);
            }

            $request->update([
                'status' => 'cancelled',
            ]);

            return $request->refresh()->load([
                'user',
                'items.book',
            ]);
        });
    }

    public function approve(
        BorrowingRequest $request,
        int $approverId
    ): BorrowingRequest {
        return DB::transaction(function () use ($request, $approverId) {
            $request = BorrowingRequest::query()
                ->lockForUpdate()
                ->findOrFail($request->id);

            if ($request->status !== 'pending') {
                throw ValidationException::withMessages([
                    'status' => 'Only pending requests can be approved.',
                ]);
            }

            $request->update([
                'status' => 'approved',
                'approved_by' => $approverId,
                'approved_at' => now(),
            ]);

            return $request->refresh()->load([
                'user',
                'approver',
                'items.book',
            ]);
        });
    }

    public function reject(
        BorrowingRequest $request,
        int $approverId
    ): BorrowingRequest {
        return DB::transaction(function () use ($request, $approverId) {
            $request = BorrowingRequest::query()
                ->lockForUpdate()
                ->findOrFail($request->id);

            if ($request->status !== 'pending') {
                throw ValidationException::withMessages([
                    'status' => 'Only pending requests can be rejected.',
                ]);
            }

            $request->update([
                'status' => 'rejected',
                'approved_by' => $approverId,
                'approved_at' => now(),
            ]);

            return $request->refresh()->load([
                'user',
                'approver',
                'items.book',
            ]);
        });
    }

    public function issue(
        BorrowingRequest $request
    ): BorrowingRequest {
        return DB::transaction(function () use ($request) {
            $request = BorrowingRequest::query()
                ->lockForUpdate()
                ->findOrFail($request->id);

            if ($request->status !== 'approved') {
                throw ValidationException::withMessages([
                    'status' => 'Only approved requests can be issued.',
                ]);
            }

            $items = $request->items()
                ->orderBy('book_id')
                ->get();

            if ($items->isEmpty()) {
                throw ValidationException::withMessages([
                    'items' => 'This request contains no books.',
                ]);
            }

            $books = Book::query()
                ->whereIn('id', $items->pluck('book_id'))
                ->orderBy('id')
                ->lockForUpdate()
                ->get()
                ->keyBy('id');

            foreach ($items as $item) {
                $book = $books->get($item->book_id);

                if (! $book) {
                    throw ValidationException::withMessages([
                        'items' => "Book ID {$item->book_id} no longer exists.",
                    ]);
                }

                if ($book->available_copies < $item->quantity) {
                    throw ValidationException::withMessages([
                        'items' => "Not enough available copies for {$book->title}.",
                    ]);
                }
            }

            foreach ($items as $item) {
                $books->get($item->book_id)
                    ->decrement('available_copies', $item->quantity);
            }

            $request->update([
                'status' => 'borrowed',
                'borrowed_at' => now(),
                'due_date' => now()->addDays(7)->toDateString(),
            ]);

            return $request->refresh()->load([
                'user',
                'approver',
                'items.book',
            ]);
        });
    }

    public function returnBook(
        BorrowingRequest $request
    ): BorrowingRequest {
        return DB::transaction(function () use ($request) {
            $request = BorrowingRequest::query()
                ->lockForUpdate()
                ->findOrFail($request->id);

            if ($request->status !== 'borrowed') {
                throw ValidationException::withMessages([
                    'status' => 'Only borrowed requests can be returned.',
                ]);
            }

            $items = $request->items()
                ->orderBy('book_id')
                ->get();

            if ($items->isEmpty()) {
                throw ValidationException::withMessages([
                    'items' => 'This request contains no books.',
                ]);
            }

            $books = Book::query()
                ->whereIn('id', $items->pluck('book_id'))
                ->orderBy('id')
                ->lockForUpdate()
                ->get()
                ->keyBy('id');

            foreach ($items as $item) {
                $book = $books->get($item->book_id);

                if (! $book) {
                    throw ValidationException::withMessages([
                        'items' => "Book ID {$item->book_id} no longer exists.",
                    ]);
                }

                if (
                    ($book->available_copies + $item->quantity) >
                    $book->total_copies
                ) {
                    throw ValidationException::withMessages([
                        'items' => "Returning {$book->title} would exceed its total inventory.",
                    ]);
                }
            }

            foreach ($items as $item) {
                $books->get($item->book_id)
                    ->increment('available_copies', $item->quantity);
            }

            $request->update([
                'status' => 'returned',
                'returned_at' => now(),
            ]);

            return $request->refresh()->load([
                'user',
                'approver',
                'items.book',
            ]);
        });
    }

    public function isOverdue(BorrowingRequest $request): bool
    {
        return $request->status === 'borrowed'
            && $request->due_date !== null
            && $request->due_date->isPast();
    }
}
