<?php

namespace App\Http\Controllers;

use App\Models\Book;
use App\Models\CartItem;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class CartController extends Controller
{
    public function index(): Response
    {
        $cartItems = CartItem::query()
            ->with([
                'book.author',
                'book.publisher',
                'book.genres',
            ])
            ->where('user_id', Auth::id())
            ->latest()
            ->get();

        return Inertia::render('Cart/Index', [
            'cartItems' => $cartItems,
            'totalItems' => $cartItems->sum('quantity'),
        ]);
    }

    public function store(Book $book): RedirectResponse
    {
        $userId = (int) Auth::id();

        DB::transaction(function () use ($book, $userId) {
            $lockedBook = Book::query()
                ->lockForUpdate()
                ->findOrFail($book->id);

            if ($lockedBook->available_copies < 1) {
                throw ValidationException::withMessages([
                    'cart' => 'This book is currently unavailable.',
                ]);
            }

            $cartItem = CartItem::query()
                ->where('user_id', $userId)
                ->where('book_id', $lockedBook->id)
                ->lockForUpdate()
                ->first();

            if ($cartItem) {
                if ($cartItem->quantity >= $lockedBook->available_copies) {
                    throw ValidationException::withMessages([
                        'cart' => 'You cannot add more copies than are currently available.',
                    ]);
                }

                $cartItem->increment('quantity');
            } else {
                CartItem::create([
                    'user_id' => $userId,
                    'book_id' => $lockedBook->id,
                    'quantity' => 1,
                ]);
            }
        });

        return back()->with('success', 'Book added to your cart.');
    }

    public function update(CartItem $cartItem): RedirectResponse
    {
        $validated = request()->validate([
            'quantity' => [
                'required',
                'integer',
                'min:1',
                'max:100',
            ],
        ]);

        $userId = (int) Auth::id();

        DB::transaction(function () use ($cartItem, $validated, $userId) {
            $item = CartItem::query()
                ->where('user_id', $userId)
                ->lockForUpdate()
                ->findOrFail($cartItem->id);

            $book = Book::query()
                ->lockForUpdate()
                ->findOrFail($item->book_id);

            $quantity = (int) $validated['quantity'];

            if ($quantity > $book->available_copies) {
                throw ValidationException::withMessages([
                    'quantity' => "Only {$book->available_copies} copies of this book are currently available.",
                ]);
            }

            $item->update([
                'quantity' => $quantity,
            ]);
        });

        return back()->with('success', 'Cart quantity updated.');
    }

    public function destroy(CartItem $cartItem): RedirectResponse
    {
        CartItem::query()
            ->where('user_id', Auth::id())
            ->whereKey($cartItem->id)
            ->delete();

        return back()->with('success', 'Book removed from your cart.');
    }
}
