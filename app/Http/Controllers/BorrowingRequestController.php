<?php

namespace App\Http\Controllers;

use App\Http\Requests\SearchRequest;
use App\Models\Book;
use App\Models\BorrowingRequest;
use App\Services\BorrowingRequestService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class BorrowingRequestController extends Controller
{
    public function __construct(
        private BorrowingRequestService $borrowingService
    ) {}

    public function index(SearchRequest $request): Response
    {
        return Inertia::render('BorrowingRequests/Index', [
            'requests' => $this->borrowingService->getAll(
                search: $request->validated('search')
            ),
            'filters' => $request->safe()->only('search'),
        ]);
    }

    public function myRequests(): Response
    {
        return Inertia::render('BorrowingRequests/MyRequests', [
            'requests' => $this->borrowingService->getUserRequests(
                (int) Auth::id()
            ),
        ]);
    }

    /**
     * Submit all cart items as one grouped borrowing request.
     */
    public function store(): RedirectResponse
    {
        $user = Auth::user();

        DB::transaction(function () use ($user) {
            $cartItems = $user->cartItems()
                ->with('book')
                ->lockForUpdate()
                ->get();

            if ($cartItems->isEmpty()) {
                throw ValidationException::withMessages([
                    'cart' => 'Your cart is empty. Please add books before submitting a request.',
                ]);
            }

            $items = $cartItems->map(function ($cartItem) {
                return [
                    'book_id' => $cartItem->book_id,
                    'quantity' => $cartItem->quantity,
                ];
            })->values()->all();

            $this->borrowingService->submit(
                (int) $user->id,
                ['items' => $items]
            );

            $user->cartItems()->delete();
        });

        return to_route('borrowing-requests.mine')
            ->with(
                'success',
                'Your borrowing request has been submitted successfully.'
            );
    }

    public function requestBook(Book $book): RedirectResponse
    {
        $this->borrowingService->submit(
            (int) Auth::id(),
            ['items' => [[
                'book_id' => $book->id,
                'quantity' => 1,
            ]]]
        );

        return to_route('borrowing-requests.mine')
            ->with('success', 'Your borrowing request has been submitted successfully.');
    }

    /**
     * Cancel the authenticated member's own pending request.
     */
    public function cancel(
        BorrowingRequest $borrowingRequest
    ): RedirectResponse {
        $this->borrowingService->cancel(
            $borrowingRequest,
            (int) Auth::id()
        );

        return back()->with(
            'success',
            'Your borrowing request has been cancelled successfully.'
        );
    }

    public function approve(
        BorrowingRequest $borrowingRequest
    ): RedirectResponse {
        $this->borrowingService->approve(
            $borrowingRequest,
            (int) Auth::id()
        );

        return back()->with(
            'success',
            'Borrowing request approved successfully.'
        );
    }

    public function reject(
        BorrowingRequest $borrowingRequest
    ): RedirectResponse {
        $this->borrowingService->reject(
            $borrowingRequest,
            (int) Auth::id()
        );

        return back()->with(
            'success',
            'Borrowing request rejected successfully.'
        );
    }

    public function issue(
        BorrowingRequest $borrowingRequest
    ): RedirectResponse {
        $this->borrowingService->issue($borrowingRequest);

        return back()->with(
            'success',
            'Books issued successfully.'
        );
    }

    public function returnBook(
        BorrowingRequest $borrowingRequest
    ): RedirectResponse {
        $this->borrowingService->returnBook($borrowingRequest);

        return back()->with(
            'success',
            'Books returned successfully.'
        );
    }
}
