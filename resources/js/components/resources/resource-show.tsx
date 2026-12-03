
import AppLayout from '@/layouts/app-layout';
import ConfirmationDialog from '@/components/confirmation-dialog';
import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowLeft,
    BookOpen,
    CalendarDays,
    FileText,
    Pencil,
    Trash2,
} from 'lucide-react';

type RecordData = Record<string, unknown>;

export interface ResourceShowProps {
    title: string;
    item: RecordData;
    columns: Array<{ key: string; label: string }>;
    resource: string;
    canManage?: boolean;
}

function valueAt(record: RecordData, path: string): string {
    const value = path.split('.').reduce<unknown>((current, key) => {
        if (typeof current !== 'object' || current === null) return undefined;
        return (current as Record<string, unknown>)[key];
    }, record);

    if (value === null || value === undefined || value === '') return '—';

    if (Array.isArray(value)) {
        return value
            .map((entry) => {
                if (typeof entry === 'object' && entry !== null) {
                    const object = entry as Record<string, unknown>;
                    return String(
                        object.name ??
                        object.title ??
                        object.genre_name ??
                        object.publisher_name ??
                        object.id ??
                        '',
                    );
                }

                return String(entry);
            })
            .filter(Boolean)
            .join(', ') || '—';
    }

    if (typeof value === 'object') return '—';

    return String(value);
}

function formatLabel(label: string) {
    return label.replace(/_/g, ' ');
}

function getCoverImage(value: unknown): string | null {
    if (typeof value !== 'string' || !value.trim()) {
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

export default function ResourceShow({
    title,
    item,
    columns,
    resource,
    canManage = true,
}: ResourceShowProps) {
    const recordId = item.id as string | number;
    const relatedBooks = Array.isArray(item.books)
        ? item.books as Array<RecordData>
        : [];

    function deleteRecord() {
        router.delete(route(`${resource}.destroy`, recordId), {
            onSuccess: () => router.reload(),
        });
    }

    return (
        <AppLayout>
            <Head title={`${title} Details`} />

            <main className="min-h-screen bg-background px-4 py-8 md:px-8">
                <div className="mx-auto max-w-5xl space-y-8">
                    <Link
                        href={route(`${resource}.index`)}
                        className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition hover:text-primary"
                    >
                        <ArrowLeft className="size-4" />
                        Back to {title}
                    </Link>

                    {/* Header */}
                    <section className="relative overflow-hidden rounded-3xl bg-[#762f43] p-7 text-white shadow-lg shadow-[#762f43]/10 md:p-10">
                        <div className="absolute -right-12 -top-16 size-64 rounded-full border-[35px] border-white/5" />
                        <div className="absolute -bottom-24 right-32 size-56 rounded-full bg-[#a65c70]/20 blur-2xl" />

                        <div className="relative flex flex-col justify-between gap-7 sm:flex-row sm:items-center">
                            <div className="flex items-center gap-5">
                                <div className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/20 md:size-20">
                                    <FileText className="size-8 text-[#f4dce0] md:size-10" />
                                </div>

                                <div>
                                    <p className="mb-2 text-xs font-semibold uppercase tracking-[0.25em] text-[#e8c5ce]">
                                        Library Management
                                    </p>

                                    <h1 className="font-serif text-3xl font-semibold tracking-tight md:text-5xl">
                                        {title} Details
                                    </h1>

                                    <p className="mt-2 text-sm text-white/70">
                                        View and manage this {title.toLowerCase()} record.
                                    </p>
                                </div>
                            </div>

                            {canManage && (
                            <div className="flex gap-2">
                                <Link
                                    href={route(`${resource}.edit`, recordId)}
                                    className="inline-flex items-center gap-2 rounded-xl bg-[#f4e7e4] px-4 py-2.5 text-sm font-semibold text-[#762f43] transition hover:bg-white"
                                >
                                    <Pencil className="size-4" />
                                    Edit
                                </Link>

                                <ConfirmationDialog
                                    title={`Delete this ${title.toLowerCase()}?`}
                                    description="This action cannot be undone. Are you sure you want to permanently delete this record?"
                                    confirmLabel="Delete"
                                    onConfirm={deleteRecord}
                                >
                                    <button
                                        type="button"
                                        className="inline-flex items-center gap-2 rounded-xl border border-white/25 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
                                    >
                                        <Trash2 className="size-4" />
                                        Delete
                                    </button>
                                </ConfirmationDialog>
                            </div>
                            )}
                        </div>
                    </section>

                    {/* Record overview */}
                    <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
                        <div className="flex items-center gap-3 border-b border-border px-6 py-5 md:px-8">
                            <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                <BookOpen className="size-5" />
                            </div>

                            <div>
                                <h2 className="font-serif text-xl font-semibold text-card-foreground">
                                    Record Information
                                </h2>
                                <p className="text-xs text-muted-foreground">
                                    Complete details and related information
                                </p>
                            </div>
                        </div>

                        <dl className="grid gap-x-10 px-6 py-2 sm:grid-cols-2 md:px-8">
                            {columns.map((column, index) => {
                                const value = valueAt(item, column.key);
                                const isEmpty = value === '—';

                                return (
                                    <div
                                        key={column.key}
                                        className={`min-w-0 border-b border-border py-5 ${index === columns.length - 1
                                            ? 'sm:border-b-0'
                                            : ''
                                            }`}
                                    >
                                        <dt className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.13em] text-muted-foreground">
                                            {index === 0 ? (
                                                <CalendarDays className="size-3.5" />
                                            ) : (
                                                <span className="size-1.5 rounded-full bg-primary/50" />
                                            )}
                                            {formatLabel(column.label)}
                                        </dt>

                                        <dd
                                            className={`whitespace-pre-line break-words text-sm leading-7 ${isEmpty
                                                ? 'italic text-muted-foreground'
                                                : 'font-medium text-card-foreground'
                                                }`}
                                        >
                                            {value}
                                        </dd>
                                    </div>
                                );
                            })}
                        </dl>
                    </section>

                    {resource === 'genres' && (
                        <section className="space-y-4">
                            <div className="flex flex-wrap items-end justify-between gap-3">
                                <div>
                                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                                        Genre Collection
                                    </p>
                                    <h2 className="mt-1 font-serif text-2xl font-semibold text-foreground md:text-3xl">
                                        Books in this Genre
                                    </h2>
                                </div>

                                <span className="rounded-full bg-muted px-3 py-1.5 text-xs font-semibold text-primary">
                                    {relatedBooks.length} {relatedBooks.length === 1 ? 'Book' : 'Books'}
                                </span>
                            </div>

                            {relatedBooks.length > 0 ? (
                                <div className="grid gap-4 sm:grid-cols-2">
                                    {relatedBooks.map((book) => {
                                        const coverImage = getCoverImage(
                                            book.cover_image,
                                        );

                                        return (
                                            <Link
                                                key={String(book.id)}
                                                href={route('books.show', book.id as string | number)}
                                                className="group flex items-center gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm transition hover:-translate-y-1 hover:border-primary/40 hover:shadow-md sm:p-5"
                                            >
                                                <div className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#762f43] text-white shadow-sm">
                                                    {coverImage ? (
                                                        <img
                                                            src={coverImage}
                                                            alt={`Cover of ${String(book.title ?? 'book')}`}
                                                            loading="lazy"
                                                            className="size-full object-cover"
                                                        />
                                                    ) : (
                                                        <BookOpen className="size-7" />
                                                    )}
                                                </div>

                                                <div className="min-w-0 flex-1">
                                                    <h3 className="line-clamp-2 font-serif text-lg font-semibold text-card-foreground transition group-hover:text-primary">
                                                        {String(book.title ?? 'Untitled')}
                                                    </h3>
                                                    {book.author &&
                                                        typeof book.author === 'object' &&
                                                        'name' in book.author ? (
                                                            <p className="mt-1 truncate text-sm text-muted-foreground">
                                                                {String(book.author.name)}
                                                            </p>
                                                        ) : null}
                                                    {book.publication_year ? (
                                                        <p className="mt-1 text-xs text-muted-foreground">
                                                            Published {String(book.publication_year)}
                                                        </p>
                                                    ) : null}
                                                </div>

                                                <span className="text-xl text-muted-foreground transition group-hover:translate-x-1 group-hover:text-primary">
                                                    →
                                                </span>
                                            </Link>
                                        );
                                    })}
                                </div>
                            ) : (
                                <div className="rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center">
                                    <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
                                        <BookOpen className="size-7" />
                                    </div>
                                    <h3 className="mt-4 font-serif text-lg font-semibold text-card-foreground">
                                        No books yet
                                    </h3>
                                    <p className="mt-1 text-sm text-muted-foreground">
                                        No books have been added to this genre.
                                    </p>
                                </div>
                            )}
                        </section>
                    )}

                    {/* Footer */}
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-muted px-6 py-5">
                        <div>
                            <p className="font-serif text-base font-semibold text-primary">
                                {title} Record
                            </p>
                            <p className="mt-1 text-xs text-muted-foreground">
                                Review the information above or return to the list.
                            </p>
                        </div>

                        <Link
                            href={route(`${resource}.index`)}
                            className="rounded-xl border border-border bg-card px-4 py-2.5 text-sm font-semibold text-primary transition hover:bg-accent hover:text-accent-foreground"
                        >
                            Back to List
                        </Link>
                    </div>
                </div>
            </main>
        </AppLayout>
    );
}
