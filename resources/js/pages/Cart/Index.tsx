import AppLayout from '@/layouts/app-layout';
import ConfirmationDialog from '@/components/confirmation-dialog';
import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowLeft,
    BookOpen,
    Minus,
    Plus,
    ShoppingCart,
    Trash2,
} from 'lucide-react';

interface Book {
    id: number;
    title: string;
    cover_image?: string | null;
    publication_year?: number | null;
    available_copies: number;
    author?: {
        name?: string;
    } | null;
    publisher?: {
        publisher_name?: string;
    } | null;
    genres?: Array<{
        id: number;
        genre_name: string;
    }>;
}

interface CartItem {
    id: number;
    book_id: number;
    quantity: number;
    book: Book;
}

interface CartIndexProps {
    cartItems: CartItem[];
    totalItems: number;
}

function getCoverImage(value?: string | null): string | null {
    if (!value?.trim()) {
        return null;
    }

    if (
        value.startsWith('http://') ||
        value.startsWith('https://') ||
        value.startsWith('/')
    ) {
        return value;
    }

    return `/storage/${value}`;
}

export default function CartIndex({
    cartItems,
    totalItems,
}: CartIndexProps) {
    function updateQuantity(item: CartItem, quantity: number) {
        if (quantity < 1 || quantity > 100) {
            return;
        }

        router.patch(
            route('cart.update', item.id),
            { quantity },
            {
                preserveScroll: true,
                onSuccess: () => router.reload(),
            },
        );
    }

    function removeItem(item: CartItem) {
        router.delete(route('cart.destroy', item.id), {
            preserveScroll: true,
            onSuccess: () => router.reload(),
        });
    }

    function submitRequest() {
        if (cartItems.length === 0) {
            return;
        }

        router.post(
            route('borrowing-requests.store'),
            {},
            {
                preserveScroll: true,
                onSuccess: () => router.reload(),
            },
        );
    }

    return (
        <AppLayout>
            <Head title="My Cart" />

            <main className="min-h-screen space-y-7 bg-background p-4 text-foreground transition-colors duration-300 sm:p-6 lg:p-8">
                {/* Hero Banner */}
                <header
                    className="relative isolate overflow-hidden rounded-[2rem] bg-cover bg-center px-6 py-9 text-white shadow-sm sm:px-9 sm:py-12 lg:px-12"
                    style={{
                        backgroundImage: `
                            linear-gradient(
                                90deg,
                                rgba(45, 12, 27, 0.96) 0%,
                                rgba(84, 31, 50, 0.88) 55%,
                                rgba(84, 31, 50, 0.45) 100%
                            ),
                            url('https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=1800&q=85')
                        `,
                    }}
                >
                    <div className="absolute -right-10 -top-16 -z-10 size-52 rounded-full border-[30px] border-white/5" />

                    <div className="relative flex flex-wrap items-center justify-between gap-5">
                        <div>
                            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#F4C9D2]">
                                ABCL Library
                            </p>

                            <h1 className="mt-3 font-serif text-3xl sm:text-4xl lg:text-5xl">
                                My Book Cart
                            </h1>

                            <p className="mt-3 max-w-xl text-sm leading-6 text-white/85 sm:text-base">
                                Review your selected books before submitting
                                your borrowing request.
                            </p>
                        </div>

                        <div className="flex size-16 items-center justify-center rounded-2xl border border-white/20 bg-white/10 backdrop-blur-sm">
                            <ShoppingCart className="size-8 text-[#FCE9ED]" />
                        </div>
                    </div>
                </header>

                {/* Cart Summary */}
                <section className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
                            Your Selection
                        </p>

                        <h2 className="mt-1 font-serif text-2xl text-foreground sm:text-3xl">
                            Selected Books
                        </h2>

                        <p className="mt-2 text-sm text-muted-foreground">
                            {cartItems.length}{' '}
                            {cartItems.length === 1 ? 'book' : 'books'} ·{' '}
                            {totalItems}{' '}
                            {totalItems === 1 ? 'copy' : 'copies'} in total
                        </p>
                    </div>

                    <Link
                        href={route('books.index')}
                        className="inline-flex h-10 items-center gap-2 rounded-full border border-border bg-card px-4 text-sm font-semibold text-foreground transition hover:bg-accent"
                    >
                        <ArrowLeft className="size-4" />
                        Continue Browsing
                    </Link>
                </section>

                {cartItems.length > 0 ? (
                    <div className="grid items-start gap-6 lg:grid-cols-[1fr_340px]">
                        {/* Cart Items */}
                        <section className="space-y-4">
                            {cartItems.map((item) => {
                                const book = item.book;
                                const image = getCoverImage(
                                    book.cover_image,
                                );

                                return (
                                    <article
                                        key={item.id}
                                        className="flex flex-col gap-5 rounded-2xl border border-border bg-card p-4 shadow-sm transition hover:shadow-md sm:flex-row sm:items-center sm:p-5"
                                    >
                                        {/* Book Cover */}
                                        <div className="flex h-40 w-full shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#321D28] p-4 sm:w-28">
                                            {image ? (
                                                <img
                                                    src={image}
                                                    alt={`Cover of ${book.title}`}
                                                    className="h-full max-w-full object-contain drop-shadow-lg"
                                                />
                                            ) : (
                                                <div className="flex h-full w-full flex-col items-center justify-center text-center text-[#FCE9ED]">
                                                    <BookOpen className="size-8 opacity-80" />
                                                    <span className="mt-2 line-clamp-2 text-xs font-serif">
                                                        {book.title}
                                                    </span>
                                                </div>
                                            )}
                                        </div>

                                        {/* Book Information */}
                                        <div className="min-w-0 flex-1">
                                            <h3 className="font-serif text-xl text-foreground">
                                                {book.title}
                                            </h3>

                                            <p className="mt-1 text-sm text-muted-foreground">
                                                By {book.author?.name ?? 'Unknown author'}
                                            </p>

                                            <p className="mt-2 text-xs text-muted-foreground">
                                                Publisher:{' '}
                                                {book.publisher?.publisher_name ?? '—'}
                                            </p>

                                            <p className="mt-1 text-xs text-muted-foreground">
                                                Publication year:{' '}
                                                {book.publication_year ?? '—'}
                                            </p>

                                            {book.genres && book.genres.length > 0 && (
                                                <div className="mt-3 flex flex-wrap gap-1.5">
                                                    {book.genres.map((genre) => (
                                                        <span
                                                            key={genre.id}
                                                            className="rounded-full border border-[#A96A80]/30 bg-[#FCE9ED] px-2.5 py-1 text-[10px] font-semibold text-[#541F32]"
                                                        >
                                                            {genre.genre_name}
                                                        </span>
                                                    ))}
                                                </div>
                                            )}
                                        </div>

                                        {/* Quantity and Remove */}
                                        <div className="flex items-center justify-between gap-4 border-t border-border pt-4 sm:flex-col sm:items-end sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0">
                                            <div>
                                                <p className="mb-2 text-right text-xs font-medium text-muted-foreground">
                                                    Quantity
                                                </p>

                                                <div className="flex items-center gap-2">
                                                    <button
                                                        type="button"
                                                        disabled={item.quantity <= 1}
                                                        onClick={() =>
                                                            updateQuantity(
                                                                item,
                                                                item.quantity - 1,
                                                            )
                                                        }
                                                        className="flex size-9 items-center justify-center rounded-lg border border-border text-foreground transition hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40"
                                                        aria-label="Decrease quantity"
                                                    >
                                                        <Minus className="size-4" />
                                                    </button>

                                                    <span className="min-w-8 text-center text-sm font-bold tabular-nums">
                                                        {item.quantity}
                                                    </span>

                                                    <button
                                                        type="button"
                                                        disabled={
                                                            item.quantity >=
                                                            Math.min(
                                                                book.available_copies,
                                                                100,
                                                            )
                                                        }
                                                        onClick={() =>
                                                            updateQuantity(
                                                                item,
                                                                item.quantity + 1,
                                                            )
                                                        }
                                                        className="flex size-9 items-center justify-center rounded-lg border border-border text-foreground transition hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40"
                                                        aria-label="Increase quantity"
                                                    >
                                                        <Plus className="size-4" />
                                                    </button>
                                                </div>
                                            </div>

                                            <ConfirmationDialog
                                                title={`Remove "${book.title}"?`}
                                                description="This will remove the book from your cart. You can add it again later."
                                                confirmLabel="Remove"
                                                onConfirm={() => removeItem(item)}
                                            >
                                                <button
                                                    type="button"
                                                    className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-destructive transition hover:bg-destructive/10"
                                                >
                                                    <Trash2 className="size-4" />
                                                    Remove
                                                </button>
                                            </ConfirmationDialog>
                                        </div>
                                    </article>
                                );
                            })}
                        </section>

                        {/* Request Summary */}
                        <aside className="rounded-2xl border border-border bg-card p-5 shadow-sm lg:sticky lg:top-6">
                            <h3 className="font-serif text-xl text-foreground">
                                Request Summary
                            </h3>

                            <div className="mt-5 space-y-4 border-b border-border pb-5">
                                <div className="flex justify-between gap-3 text-sm">
                                    <span className="text-muted-foreground">
                                        Selected books
                                    </span>

                                    <span className="font-semibold text-foreground">
                                        {cartItems.length}
                                    </span>
                                </div>

                                <div className="flex justify-between gap-3 text-sm">
                                    <span className="text-muted-foreground">
                                        Total copies
                                    </span>

                                    <span className="font-semibold text-foreground">
                                        {totalItems}
                                    </span>
                                </div>
                            </div>

                            <div className="mt-5 rounded-xl bg-[#FCE9ED] p-4">
                                <p className="text-sm font-semibold text-[#541F32]">
                                    One grouped request
                                </p>

                                <p className="mt-1 text-xs leading-5 text-[#754456]">
                                    All selected books will be submitted
                                    together. The librarian will approve or
                                    reject the entire request.
                                </p>
                            </div>

                            <ConfirmationDialog
                                title="Submit your borrowing request?"
                                description="All books in your cart will be sent together as one request for librarian approval."
                                confirmLabel="Submit request"
                                destructive={false}
                                onConfirm={submitRequest}
                            >
                                <button
                                    type="button"
                                    className="mt-5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#541F32] px-4 text-sm font-semibold text-white transition hover:bg-[#762F43]"
                                >
                                    <ShoppingCart className="size-4" />
                                    Submit Borrowing Request
                                </button>
                            </ConfirmationDialog>

                            <p className="mt-3 text-center text-xs leading-5 text-muted-foreground">
                                Adding books to your cart does not reserve
                                or deduct library copies.
                            </p>
                        </aside>
                    </div>
                ) : (
                    /* Empty Cart */
                    <section className="rounded-3xl border border-dashed border-border bg-card px-6 py-16 text-center shadow-sm">
                        <div className="mx-auto flex size-20 items-center justify-center rounded-3xl bg-[#FCE9ED] text-[#541F32]">
                            <ShoppingCart className="size-9" />
                        </div>

                        <h3 className="mt-6 font-serif text-2xl text-foreground">
                            Your cart is empty
                        </h3>

                        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
                            You haven't added any books yet. Browse the
                            library collection and add books you would like
                            to borrow.
                        </p>

                        <Link
                            href={route('books.index')}
                            className="mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-[#541F32] px-6 text-sm font-semibold text-white transition hover:bg-[#762F43]"
                        >
                            <BookOpen className="size-4" />
                            Browse Books
                        </Link>
                    </section>
                )}
            </main>
        </AppLayout>
    );
}
