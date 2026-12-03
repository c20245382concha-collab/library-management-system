
import AppLayout from '@/layouts/app-layout';
import ConfirmationDialog from '@/components/confirmation-dialog';
import { paginationHref } from '@/lib/pagination';
import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowRight,
    BookOpen,
    CalendarDays,
    Clock3,
    Library,
    RotateCcw,
    XCircle,
} from 'lucide-react';

interface RequestBook {
    id: number;
    title: string;
    author?: { name: string };
    publisher?: { publisher_name: string };
}

interface RequestBookItem {
    id: number;
    book_id: number;
    quantity: number;
    book?: RequestBook | null;
}

interface RequestItem {
    id: number;
    status: string;
    requested_at?: string;
    due_date?: string | null;
    items?: RequestBookItem[];
}

interface RequestPage {
    data: RequestItem[];
    links?: Array<{
        url: string | null;
        label: string;
        active: boolean;
    }>;
}

function dateLabel(value?: string | null): string {
    if (!value) return '—';

    const date = new Date(value);

    return Number.isNaN(date.getTime())
        ? '—'
        : date.toLocaleDateString(undefined, {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        });
}

function statusStyle(status: string) {
    switch (status.toLowerCase()) {
        case 'pending':
            return 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300';
        case 'approved':
            return 'border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-900/60 dark:bg-sky-950/40 dark:text-sky-300';
        case 'borrowed':
            return 'border-violet-200 bg-violet-50 text-violet-700 dark:border-violet-900/60 dark:bg-violet-950/40 dark:text-violet-300';
        case 'returned':
            return 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300';
        case 'rejected':
            return 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300';
        case 'cancelled':
            return 'border-slate-200 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300';
        default:
            return 'border-border bg-muted text-muted-foreground';
    }
}

function StatusBadge({ status }: { status: string }) {
    return (
        <span
            className={`inline-flex items-center rounded-full border px-3 py-1.5 text-xs font-semibold capitalize ${statusStyle(status)}`}
        >
            <span className="mr-2 size-1.5 rounded-full bg-current" />
            {status}
        </span>
    );
}

function getItems(item: RequestItem) {
    return item.items ?? [];
}

function getTotalCopies(item: RequestItem) {
    return getItems(item).reduce(
        (total, bookItem) => total + bookItem.quantity,
        0,
    );
}

function RequestBooks({ item }: { item: RequestItem }) {
    const books = getItems(item);

    if (books.length === 0) {
        return (
            <p className="text-sm text-muted-foreground">
                No book details available.
            </p>
        );
    }

    return (
        <div className="space-y-3">
            {books.map((bookItem) => (
                <div
                    key={bookItem.id}
                    className="flex items-start gap-3 rounded-xl border border-border bg-background p-3"
                >
                    <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        <BookOpen className="size-5" />
                    </div>

                    <div className="min-w-0 flex-1">
                        {bookItem.book ? (
                            <Link
                                href={route('books.show', bookItem.book.id)}
                                className="break-words font-serif text-base font-bold text-card-foreground transition hover:text-primary"
                            >
                                {bookItem.book.title}
                            </Link>
                        ) : (
                            <p className="font-serif text-base font-bold text-card-foreground">
                                Unknown Book
                            </p>
                        )}

                        <p className="mt-1 text-xs text-muted-foreground">
                            {bookItem.book?.author?.name ?? 'Unknown author'}
                        </p>

                        <p className="mt-1 text-xs text-muted-foreground">
                            {bookItem.book?.publisher?.publisher_name ??
                                'Unknown publisher'}
                        </p>
                    </div>

                    <span className="shrink-0 rounded-lg bg-primary/10 px-2.5 py-1.5 text-xs font-bold text-primary">
                        × {bookItem.quantity}
                    </span>
                </div>
            ))}

            <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs font-medium text-muted-foreground">
                <span>
                    {books.length}{' '}
                    {books.length === 1 ? 'book title' : 'book titles'}
                </span>

                <span>
                    {getTotalCopies(item)}{' '}
                    {getTotalCopies(item) === 1
                        ? 'total copy'
                        : 'total copies'}
                </span>
            </div>
        </div>
    );
}

export default function MyBorrowingRequests({
    requests,
}: {
    requests: RequestPage;
}) {
    const pendingCount = requests.data.filter(
        (item) => item.status === 'pending',
    ).length;

    const borrowedCount = requests.data.filter(
        (item) => item.status === 'borrowed',
    ).length;

    const returnedCount = requests.data.filter(
        (item) => item.status === 'returned',
    ).length;

    const cancelledCount = requests.data.filter(
        (item) => item.status === 'cancelled',
    ).length;

    const statistics = [
        {
            label: 'Total Requests',
            value: requests.data.length,
            icon: BookOpen,
            style: 'bg-white/15 text-white',
        },
        {
            label: 'Pending Requests',
            value: pendingCount,
            icon: Clock3,
            style: 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300',
        },
        {
            label: 'Currently Borrowed',
            value: borrowedCount,
            icon: Library,
            style: 'bg-violet-50 text-violet-700 dark:bg-violet-950/40 dark:text-violet-300',
        },
        {
            label: 'Returned Requests',
            value: returnedCount,
            icon: RotateCcw,
            style: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300',
        },
        {
            label: 'Cancelled Requests',
            value: cancelledCount,
            icon: XCircle,
            style: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
        },
    ];

    function cancelRequest(requestId: number) {
        router.patch(
            route('borrowing-requests.cancel', requestId),
            {},
            {
                preserveScroll: true,
            },
        );
    }

    return (
        <AppLayout>
            <Head title="My Borrowing Requests" />

            <main className="min-h-screen bg-background px-4 py-7 text-foreground md:px-8 md:py-10">
                <div className="mx-auto max-w-6xl space-y-8">

                    {/* Hero Banner - Matching Admin Design */}
                    <header
                        className="relative isolate overflow-hidden rounded-[2rem] bg-[#541F32] bg-cover bg-center px-6 py-8 text-white shadow-sm md:px-9 md:py-10"
                        style={{
                            backgroundImage: `
                                linear-gradient(
                                    90deg,
                                    rgba(45, 12, 27, 0.96) 0%,
                                    rgba(84, 31, 50, 0.88) 48%,
                                    rgba(84, 31, 50, 0.40) 100%
                                ),
                                url('https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=1800&q=85')
                            `,
                        }}
                    >
                        <div className="absolute -right-10 -top-20 -z-10 size-64 rounded-full border-[35px] border-white/5" />

                        <div className="absolute -bottom-24 right-48 -z-10 size-52 rounded-full bg-[#A3264B]/30 blur-2xl" />

                        <div className="relative flex flex-col justify-between gap-6 md:flex-row md:items-center">
                            <div className="max-w-2xl">
                                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-[#F4C9D2]">
                                    <BookOpen className="size-4" />
                                    ABCL Library
                                </div>

                                <h1 className="mt-3 font-serif text-3xl md:text-4xl lg:text-5xl">
                                    My Borrowing Requests
                                </h1>

                                <p className="mt-3 max-w-xl text-sm leading-6 text-white/85 sm:text-base">
                                    Keep track of your book requests, borrowing
                                    progress, and return schedules all in one
                                    place.
                                </p>
                            </div>

                            <Link
                                href={route('books.index')}
                                className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#f4e7e4] px-5 text-sm font-semibold text-[#762f43] transition hover:bg-white"
                            >
                                <BookOpen className="size-4" />
                                Browse Books
                                <ArrowRight className="size-4" />
                            </Link>
                        </div>
                    </header>

                    {/* Statistics - Dark Burgundy Cards */}
                    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
                        {statistics.map((stat) => (
                            <div
                                key={stat.label}
                                className="group relative overflow-hidden rounded-2xl border border-border bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg dark:bg-card"
                            >
                                <div className="relative z-10">
                                    <div className="flex items-center justify-between">
                                        <p className="text-sm font-medium text-gray-500 dark:text-muted-foreground">
                                            {stat.label}
                                        </p>

                                        <div
                                            className={`flex size-11 items-center justify-center rounded-xl ${stat.style}`}
                                        >
                                            <stat.icon className="size-5" />
                                        </div>
                                    </div>

                                    <p className="mt-3 font-serif text-3xl font-bold text-[#541F32] dark:text-foreground">
                                        {stat.value}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </section>

                    {/* Original Request History - Unchanged */}
                    <section className="overflow-hidden rounded-3xl border border-border bg-card shadow-sm">
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-5 md:p-7">
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                                    Your Library Activity
                                </p>

                                <h2 className="mt-1 font-serif text-2xl font-bold text-card-foreground">
                                    Request History
                                </h2>

                                <p className="mt-1 text-sm text-muted-foreground">
                                    View all books and quantities included in your requests.
                                </p>
                            </div>

                            <span className="rounded-full bg-primary/10 px-4 py-2 text-xs font-semibold text-primary">
                                {requests.data.length} Records
                            </span>
                        </div>

                        {requests.data.length > 0 ? (
                            <div className="divide-y divide-border">
                                {requests.data.map((item) => (
                                    <article
                                        key={item.id}
                                        className="p-5 transition hover:bg-muted/50 md:p-7"
                                    >
                                        <div className="flex flex-col gap-5">

                                            {/* Request Heading */}
                                            <div className="flex flex-wrap items-center justify-between gap-3">
                                                <div>
                                                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                                        Borrowing Transaction
                                                    </p>

                                                    <h3 className="mt-1 font-serif text-xl font-bold text-card-foreground">
                                                        Request #{item.id}
                                                    </h3>
                                                </div>

                                                <div className="flex flex-wrap items-center gap-2">
                                                    <StatusBadge status={item.status} />

                                                    {item.status.toLowerCase() ===
                                                        'pending' && (
                                                            <ConfirmationDialog
                                                                title={`Cancel request #${item.id}?`}
                                                                description="This action cannot be undone. Are you sure you want to cancel this borrowing request?"
                                                                confirmLabel="Cancel request"
                                                                onConfirm={() =>
                                                                    cancelRequest(item.id)
                                                                }
                                                            >
                                                                <button
                                                                    type="button"
                                                                    className="inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300 dark:hover:bg-rose-950"
                                                                >
                                                                    <XCircle className="size-4" />
                                                                    Cancel Request
                                                                </button>
                                                            </ConfirmationDialog>
                                                        )}
                                                </div>
                                            </div>

                                            {/* Requested Books */}
                                            <div>
                                                <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                                    Books in this request
                                                </p>

                                                <RequestBooks item={item} />
                                            </div>

                                            {/* Request Details */}
                                            <div className="grid gap-4 border-t border-border pt-5 sm:grid-cols-2">
                                                <div>
                                                    <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                                        <CalendarDays className="size-3.5" />
                                                        Requested Date
                                                    </p>

                                                    <p className="mt-1 text-sm font-semibold text-foreground">
                                                        {dateLabel(item.requested_at)}
                                                    </p>
                                                </div>

                                                <div>
                                                    <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                                        <Clock3 className="size-3.5" />
                                                        Due Date
                                                    </p>

                                                    <p className="mt-1 text-sm font-semibold text-foreground">
                                                        {dateLabel(item.due_date)}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    </article>
                                ))}
                            </div>
                        ) : (
                            <div className="px-6 py-16 text-center">
                                <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                                    <BookOpen className="size-7" />
                                </div>

                                <h3 className="mt-5 font-serif text-xl font-bold text-card-foreground">
                                    No Borrowing Requests Yet
                                </h3>

                                <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
                                    You haven't requested any books yet. Explore
                                    the library catalogue and find something to read.
                                </p>

                                <Link
                                    href={route('books.index')}
                                    className="mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"
                                >
                                    Explore the Collection
                                    <ArrowRight className="size-4" />
                                </Link>
                            </div>
                        )}

                        {/* Original Pagination */}
                        {requests.links && requests.data.length > 0 && (
                            <nav
                                aria-label="Pagination"
                                className="flex flex-wrap gap-2 border-t border-border px-5 py-4 md:px-7"
                            >
                                {requests.links.map((link, index) =>
                                    link.url ? (
                                        <Link
                                            key={`${link.label}-${index}`}
                                            href={paginationHref(link.url)}
                                            preserveScroll
                                            className={`rounded-lg border px-3 py-2 text-sm transition ${link.active
                                                ? 'border-primary bg-primary text-primary-foreground'
                                                : 'border-border text-muted-foreground hover:bg-muted'
                                                }`}
                                        >
                                            {link.label.replace(/&laquo;|&raquo;/g, '').trim()}
                                        </Link>
                                    ) : (
                                        <span
                                            key={`${link.label}-${index}`}
                                            aria-disabled="true"
                                            className="rounded-lg border border-border px-3 py-2 text-sm text-muted-foreground opacity-40"
                                        >
                                            {link.label.replace(/&laquo;|&raquo;/g, '').trim()}
                                        </span>
                                    ),
                                )}
                            </nav>
                        )}
                    </section>
                </div>
            </main>
        </AppLayout>
    );
}
