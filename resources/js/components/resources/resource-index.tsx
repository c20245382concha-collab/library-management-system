import AppLayout from '@/layouts/app-layout';
import { paginationHref } from '@/lib/pagination';
import { Head, Link, router } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import {
    ArrowRight,
    BookOpen,
    CheckCircle2,
    Eye,
    Pencil,
    Plus,
    Search,
    ShoppingCart,
    Trash2,
} from 'lucide-react';

type Row = Record<string, unknown>;

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface Toast {
    message: string;
    type: 'success' | 'error';
}

export interface ResourceIndexProps {
    title: string;
    description?: string;
    resource: string;
    items: Row[] | { data: Row[]; links?: PaginationLink[] };
    columns: Array<{
        key: string;
        label: string;
        render?: (row: Row) => React.ReactNode;
    }>;
    filters?: { search?: string };
    canManage?: boolean;
    canCreate?: boolean;
    canShow?: boolean;
    canEdit?: boolean;
    averageRating?: number;
    totalReviews?: number;
}

function rowsFrom(items: ResourceIndexProps['items']): Row[] {
    return Array.isArray(items) ? items : items.data;
}

function linksFrom(items: ResourceIndexProps['items']): PaginationLink[] {
    return Array.isArray(items) ? [] : (items.links ?? []);
}

function getValue(row: Row, path: string): unknown {
    return path.split('.').reduce<unknown>((current, key) => {
        if (typeof current !== 'object' || current === null) {
            return undefined;
        }

        return (current as Record<string, unknown>)[key];
    }, row);
}

function cellValue(row: Row, path: string): string {
    const value = getValue(row, path);

    if (value === null || value === undefined || value === '') {
        return '—';
    }

    if (Array.isArray(value)) {
        return value
            .map((item) => {
                if (typeof item === 'object' && item !== null) {
                    const record = item as Record<string, unknown>;
                    return String(record.genre_name ?? record.name ?? '');
                }

                return String(item);
            })
            .filter(Boolean)
            .join(', ');
    }

    if (typeof value === 'object') {
        return '—';
    }

    if (
        path === 'profile.bio' ||
        path === 'author_profile.bio' ||
        path === 'bio'
    ) {
        const biography = String(value);

        return biography.length > 100
            ? `${biography.slice(0, 100).trim()}...`
            : biography;
    }

    return String(value);
}

function RatingStars({ value }: { value: unknown }) {
    const rating = Math.max(0, Math.min(5, Number(value) || 0));

    return (
        <div
            className="flex items-center gap-1 whitespace-nowrap"
            aria-label={`${rating} out of 5 stars`}
        >
            {[1, 2, 3, 4, 5].map((star) => (
                <span
                    key={star}
                    className={
                        star <= rating
                            ? 'text-yellow-500'
                            : 'text-muted-foreground/30'
                    }
                >
                    ★
                </span>
            ))}

            <span className="ml-1 text-xs text-muted-foreground">
                ({rating}/5)
            </span>
        </div>
    );
}

function ratingValue(row: Row, path: string): React.ReactNode | null {
    if (path !== 'rating' && path !== 'stars') {
        return null;
    }

    return <RatingStars value={getValue(row, path)} />;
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

function formatAvailability(row: Row): {
    label: string;
    available: boolean;
} {
    const availableCopies = Number(row.available_copies ?? 0);

    return availableCopies > 0
        ? {
            label: `${availableCopies} ${availableCopies === 1 ? 'copy' : 'copies'} available`,
            available: true,
        }
        : {
            label: 'Currently unavailable',
            available: false,
        };
}

export default function ResourceIndex({
    title,
    description,
    resource,
    items,
    columns,
    filters,
    canManage = true,
    canCreate = canManage,
    canShow = true,
    canEdit = canManage,
    averageRating,
    totalReviews,
}: ResourceIndexProps) {
    const [search, setSearch] = useState(filters?.search ?? '');
    const [toast, setToast] = useState<Toast | null>(null);

    useEffect(() => {
        if (!toast) return;

        const timeout = window.setTimeout(() => {
            setToast(null);
        }, 3000);

        return () => window.clearTimeout(timeout);
    }, [toast]);

    const rows = rowsFrom(items);
    const links = linksFrom(items);

    const routes = {
        index: `${resource}.index`,
        create: `${resource}.create`,
        show: `${resource}.show`,
        edit: `${resource}.edit`,
        delete: `${resource}.destroy`,
    };

    const isBookCatalogue =
        resource === 'books' ||
        title.toLowerCase().includes('book') ||
        rows.some(
            (row) =>
                'cover_image' in row ||
                'available_copies' in row,
        );

    const isAuthorResource = resource === 'authors';
    const isPublisherResource = resource === 'publishers';
    const isGenreResource = resource === 'genres';
    const isUserResource = resource === 'users';
    const isReviewResource = resource === 'reviews';
    const isSystemReviewResource = resource === 'system-reviews';

    const heroImage = isBookCatalogue
        ? 'https://images.unsplash.com/photo-1495446815901-a7297e633e8d?auto=format&fit=crop&w=1800&q=85'
        : isAuthorResource
            ? 'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1800&q=85'
            : isPublisherResource
                ? 'https://images.unsplash.com/photo-1504270997636-07ddfbd48945?auto=format&fit=crop&w=1800&q=85'
                : isGenreResource
                    ? 'https://images.unsplash.com/photo-1516979187457-637abb4f9353?auto=format&fit=crop&w=1800&q=85'
                    : isUserResource
                        ? 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1800&q=85'
                        : isReviewResource
                            ? 'https://images.unsplash.com/photo-1519682337058-a94d519337bc?auto=format&fit=crop&w=1800&q=85'
                            : isSystemReviewResource
                                ? 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1800&q=85'
                                : null;

    const heroTitle = isBookCatalogue
        ? 'Explore the Collection'
        : isAuthorResource
            ? 'Meet the Authors'
            : isPublisherResource
                ? 'Our Publishing Partners'
                : isGenreResource
                    ? 'Explore Book Genres'
                    : isUserResource
                        ? 'Our Library Community'
                        : isReviewResource
                            ? 'Reader Reviews'
                            : isSystemReviewResource
                                ? 'Community Feedback'
                                : title;

    const heroDescription =
        description ??
        (isBookCatalogue
            ? 'Discover stories, knowledge, and new perspectives from our library collection.'
            : isAuthorResource
                ? 'Discover the creative minds behind the stories, ideas, and knowledge in our library.'
                : isPublisherResource
                    ? 'Explore the publishers who bring books, stories, and knowledge to our library.'
                    : isGenreResource
                        ? 'Explore different genres, discover your favorite reading styles, and find your next great read.'
                        : isUserResource
                            ? 'Manage library members and keep our reading community connected.'
                            : isReviewResource
                                ? 'Explore reader feedback, ratings, and reviews to discover what our library community thinks about its books.'
                                : isSystemReviewResource
                                    ? 'See how library users rate their experience and share feedback to help us improve our library services.'
                                    : `Manage and organize your library ${title.toLowerCase()}.`);

    function searchItems(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();

        router.get(
            route(routes.index),
            { search },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    }

    function deleteItem(id: unknown) {
        if (typeof id !== 'string' && typeof id !== 'number') {
            return;
        }

        const resourceName = title.toLowerCase().replace(/s$/, '');

        if (window.confirm(`Delete this ${resourceName}?`)) {
            router.delete(route(routes.delete, id), {
                onSuccess: () => router.reload(),
            });
        }
    }

    function addToCart(id: unknown) {
        if (typeof id !== 'string' && typeof id !== 'number') {
            return;
        }

        setToast(null);

        router.post(
            route('cart.store', id),
            {},
            {
                preserveScroll: true,
                preserveState: true,

                onSuccess: () => {
                    setToast({
                        message: 'The book has been added to your cart.',
                        type: 'success',
                    });
                },

                onError: (errors) => {
                    const errorMessage = Object.values(errors)[0];

                    setToast({
                        message: errorMessage
                            ? String(errorMessage)
                            : 'Unable to add this book to your cart. Please try again.',
                        type: 'error',
                    });
                },
            },
        );
    }

    function ActionButtons({ row }: { row: Row }) {
        return (
            <div className="flex items-center gap-1">
                {canShow && (
                    <Link
                        aria-label={`View ${title}`}
                        title="View"
                        href={route(routes.show, row.id as string | number)}
                        className="flex size-9 items-center justify-center rounded-xl text-muted-foreground transition hover:bg-accent hover:text-accent-foreground"
                    >
                        <Eye className="size-4" />
                    </Link>
                )}

                {canManage && (
                    <>
                        {canEdit && (
                            <Link
                                aria-label={`Edit ${title}`}
                                title="Edit"
                                href={route(routes.edit, row.id as string | number)}
                                className="flex size-9 items-center justify-center rounded-xl text-muted-foreground transition hover:bg-accent hover:text-accent-foreground"
                            >
                                <Pencil className="size-4" />
                            </Link>
                        )}

                        <button
                            type="button"
                            aria-label={`Delete ${title}`}
                            title="Delete"
                            onClick={() => deleteItem(row.id)}
                            className="flex size-9 items-center justify-center rounded-xl text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive"
                        >
                            <Trash2 className="size-4" />
                        </button>
                    </>
                )}
            </div>
        );
    }

    return (
        <AppLayout>
            <Head title={title} />

            <main className="min-h-screen space-y-7 bg-background p-4 text-foreground transition-colors duration-300 sm:p-6 lg:p-8">
                {/* Cart Notification */}
                {toast && (
                    <div
                        role="alert"
                        className="fixed right-5 top-5 z-[100] flex w-[calc(100%-2.5rem)] max-w-sm items-center gap-3 rounded-2xl border border-border bg-card px-5 py-4 text-card-foreground shadow-xl animate-in slide-in-from-top-3 duration-300"
                    >
                        <div
                            className={`flex size-10 shrink-0 items-center justify-center rounded-full ${toast.type === 'success'
                                ? 'bg-emerald-100 text-emerald-700'
                                : 'bg-red-100 text-red-700'
                                }`}
                        >
                            {toast.type === 'success' ? (
                                <CheckCircle2 className="size-5" />
                            ) : (
                                <ShoppingCart className="size-5" />
                            )}
                        </div>

                        <div className="min-w-0 flex-1">
                            <p className="text-sm font-bold text-foreground">
                                {toast.type === 'success'
                                    ? 'Added to cart successfully!'
                                    : 'Unable to add to cart'}
                            </p>

                            <p className="mt-0.5 text-xs text-muted-foreground">
                                {toast.message}
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={() => setToast(null)}
                            className="text-xl leading-none text-muted-foreground transition hover:text-foreground"
                            aria-label="Close notification"
                        >
                            ×
                        </button>
                    </div>
                )}

                {/* Page Heading / Hero Banner */}
                <header
                    className="relative isolate overflow-hidden rounded-[2rem] bg-[#541F32] bg-cover bg-center px-6 py-8 text-white shadow-sm sm:px-9 sm:py-10 lg:px-12"
                    style={
                        heroImage
                            ? {
                                backgroundImage: `
                                    linear-gradient(
                                        90deg,
                                        rgba(45, 12, 27, 0.96) 0%,
                                        rgba(84, 31, 50, 0.88) 48%,
                                        rgba(84, 31, 50, 0.40) 100%
                                    ),
                                    url('${heroImage}')
                                `,
                            }
                            : undefined
                    }
                >
                    <div className="absolute -right-10 -top-16 -z-10 size-52 rounded-full border-[30px] border-white/5" />

                    <div className="absolute -bottom-24 right-36 -z-10 size-48 rounded-full bg-[#A3264B]/30 blur-2xl" />

                    <div className="relative flex flex-wrap items-end justify-between gap-6">
                        <div className="max-w-2xl">
                            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#F4C9D2]">
                                ABCL Library
                            </p>

                            <h1 className="mt-3 font-serif text-3xl sm:text-4xl lg:text-5xl">
                                {heroTitle}
                            </h1>

                            <p className="mt-3 max-w-xl text-sm leading-6 text-white/85 sm:text-base">
                                {heroDescription}
                            </p>
                        </div>

                        {canCreate && (
                            <Link
                                href={route(routes.create)}
                                className="inline-flex h-11 items-center gap-2 rounded-full bg-[#FCE9ED] px-5 text-sm font-semibold text-[#541F32] transition hover:bg-white"
                            >
                                <Plus className="size-4" />
                                Add {title.replace(/s$/, '')}
                            </Link>
                        )}
                    </div>
                </header>

                {/* System Review Statistics */}
                {title === 'System Reviews' && (
                    <section className="grid gap-5 sm:grid-cols-2">
                        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
                            <p className="text-sm text-muted-foreground">
                                Average User Rating
                            </p>

                            <div className="mt-3 flex items-center gap-3">
                                <span className="text-4xl font-bold text-[#541F32]">
                                    {Number(averageRating ?? 0).toFixed(2)}
                                </span>

                                <div>
                                    <p className="text-xl text-yellow-500">
                                        {'★'.repeat(
                                            Math.max(
                                                0,
                                                Math.min(
                                                    5,
                                                    Math.round(averageRating ?? 0),
                                                ),
                                            ),
                                        )}
                                        {'☆'.repeat(
                                            5 -
                                            Math.max(
                                                0,
                                                Math.min(
                                                    5,
                                                    Math.round(averageRating ?? 0),
                                                ),
                                            ),
                                        )}
                                    </p>

                                    <p className="text-xs text-muted-foreground">
                                        Out of 5 stars
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
                            <p className="text-sm text-muted-foreground">
                                Total User Reviews
                            </p>

                            <p className="mt-3 text-4xl font-bold text-[#541F32]">
                                {totalReviews ?? 0}
                            </p>

                            <p className="mt-2 text-xs text-muted-foreground">
                                Submitted reviews
                            </p>
                        </div>
                    </section>
                )}

                {/* Search and Section Heading */}
                <section className="space-y-4">
                    <div className="flex flex-wrap items-end justify-between gap-3">
                        <div>
                            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
                                Library Catalogue
                            </p>

                            <h2 className="mt-1 font-serif text-2xl text-foreground sm:text-3xl">
                                {isBookCatalogue
                                    ? 'Find your next read'
                                    : `Browse ${title}`}
                            </h2>
                        </div>

                        <p className="text-sm text-muted-foreground">
                            {rows.length}{' '}
                            {rows.length === 1 ? 'result' : 'results'} on this page
                        </p>
                    </div>

                    <form
                        onSubmit={searchItems}
                        className="flex w-full max-w-2xl gap-2"
                    >
                        <label className="relative flex-1">
                            <Search className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

                            <input
                                value={search}
                                onChange={(event) => setSearch(event.target.value)}
                                maxLength={255}
                                placeholder={`Search ${title.toLowerCase()}...`}
                                className="h-12 w-full rounded-2xl border border-input bg-card pl-11 pr-4 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-ring/20"
                            />
                        </label>

                        <button
                            type="submit"
                            className="inline-flex h-12 items-center gap-2 rounded-2xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
                        >
                            <Search className="size-4 sm:hidden" />
                            <span className="hidden sm:inline">Search</span>
                        </button>
                    </form>
                </section>

                {/* Book Catalogue */}
                {isBookCatalogue ? (
                    <section>
                        {rows.length > 0 ? (
                            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                                {rows.map((row, index) => {
                                    const image = getCoverImage(row.cover_image);
                                    const availability = formatAvailability(row);

                                    const genres = Array.isArray(row.genres)
                                        ? row.genres
                                            .map((genre) => {
                                                if (
                                                    typeof genre === 'object' &&
                                                    genre !== null
                                                ) {
                                                    return String(
                                                        (
                                                            genre as Record<
                                                                string,
                                                                unknown
                                                            >
                                                        ).genre_name ?? '',
                                                    );
                                                }

                                                return '';
                                            })
                                            .filter(Boolean)
                                        : [];

                                    return (
                                        <article
                                            key={String(row.id ?? index)}
                                            className="group relative flex min-w-0 flex-col overflow-hidden rounded-[1.5rem] border border-[#8E5368]/40 bg-[#281720] shadow-[0_8px_28px_rgba(40,10,25,0.12)] transition duration-300 hover:-translate-y-1 hover:border-[#C17B94]/70 hover:shadow-[0_16px_35px_rgba(84,31,50,0.22)]"
                                        >
                                            {/* Book Cover Display */}
                                            <div
                                                className="relative flex h-64 items-center justify-center overflow-hidden border-b border-[#9B6478]/30 p-6"
                                                style={{
                                                    background: `
                                                        radial-gradient(
                                                            ellipse at 50% 42%,
                                                            rgba(198, 116, 146, 0.30) 0%,
                                                            rgba(112, 47, 72, 0.22) 38%,
                                                            transparent 72%
                                                        ),
                                                        linear-gradient(
                                                            145deg,
                                                            #482335 0%,
                                                            #321A28 55%,
                                                            #24151E 100%
                                                        )
                                                    `,
                                                }}
                                            >
                                                {/* Decorative background circles */}
                                                <div className="pointer-events-none absolute -right-12 -top-16 size-48 rounded-full border border-[#F4C9D2]/10" />
                                                <div className="pointer-events-none absolute -right-7 -top-11 size-36 rounded-full border border-[#F4C9D2]/10" />
                                                <div className="pointer-events-none absolute -bottom-16 -left-12 size-48 rounded-full border border-[#F4C9D2]/10" />

                                                {/* Soft background glow */}
                                                <div className="pointer-events-none absolute bottom-5 left-1/2 h-12 w-36 -translate-x-1/2 rounded-full bg-[#E5A7BA]/20 blur-2xl" />

                                                {image ? (
                                                    <img
                                                        src={image}
                                                        alt={`Cover of ${String(row.title ?? 'book')}`}
                                                        className="relative z-10 h-full max-w-[65%] object-contain drop-shadow-[0_15px_12px_rgba(0,0,0,0.45)] transition duration-500 group-hover:scale-105 group-hover:-translate-y-1"
                                                        loading="lazy"
                                                    />
                                                ) : (
                                                    <div className="relative z-10 flex h-full w-[65%] flex-col items-center justify-between rounded-sm border border-[#D9A5B5]/60 bg-gradient-to-br from-[#75364F] via-[#541F32] to-[#321725] p-5 text-center text-[#FCE9ED] shadow-[0_15px_20px_rgba(0,0,0,0.35)]">
                                                        <div className="h-1 w-9 bg-[#DFAAB8]" />

                                                        <div>
                                                            <BookOpen className="mx-auto size-8 opacity-80" />

                                                            <p className="mt-4 font-serif text-xl leading-tight">
                                                                {String(
                                                                    row.title ?? 'Library Book',
                                                                )}
                                                            </p>
                                                        </div>

                                                        <span className="text-[9px] font-semibold uppercase tracking-[0.2em]">
                                                            ABCL Library
                                                        </span>
                                                    </div>
                                                )}

                                                {/* Availability Badge */}
                                                <div className="absolute right-3 top-3 z-20">
                                                    <span
                                                        className={`inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-[10px] font-semibold shadow-md backdrop-blur-sm ${availability.available
                                                            ? 'border-emerald-300/20 bg-emerald-950/90 text-emerald-300'
                                                            : 'border-red-300/20 bg-red-950/90 text-red-300'
                                                            }`}
                                                    >
                                                        <CheckCircle2 className="size-3" />

                                                        {availability.available
                                                            ? 'Available'
                                                            : 'Unavailable'}
                                                    </span>
                                                </div>

                                                {/* Small decorative accent */}
                                                <div className="absolute bottom-3 left-4 right-4 flex items-center justify-center gap-2 opacity-40">
                                                    <span className="h-px flex-1 bg-[#E9B6C5]" />
                                                    <span className="size-1.5 rotate-45 border border-[#E9B6C5]" />
                                                    <span className="h-px flex-1 bg-[#E9B6C5]" />
                                                </div>
                                            </div>

                                            {/* Book Details */}
                                            <div className="flex flex-1 flex-col bg-gradient-to-b from-[#321D28] to-[#24171E] p-5">
                                                <div className="flex min-h-6 flex-wrap gap-1.5">
                                                    {genres.slice(0, 2).map((genre) => (
                                                        <span
                                                            key={genre}
                                                            className="rounded-full border border-[#A96A80]/30 bg-[#6B344B]/40 px-2.5 py-1 text-[10px] font-semibold text-[#F0C7D3]"
                                                        >
                                                            {genre}
                                                        </span>
                                                    ))}
                                                </div>

                                                <h3 className="mt-3 line-clamp-2 font-serif text-xl leading-snug text-[#FCE9ED]">
                                                    {String(
                                                        row.title ?? 'Untitled Book',
                                                    )}
                                                </h3>

                                                <p className="mt-2 text-sm text-[#D3B7C1]">
                                                    {row.author &&
                                                        typeof row.author === 'object'
                                                        ? `By ${String((row.author as Record<string, unknown>).name ?? 'Unknown author')}`
                                                        : 'Author information unavailable'}
                                                </p>

                                                <div className="mt-4 space-y-1 border-t border-[#A96A80]/25 pt-3 text-xs text-[#C9AAB6]">
                                                    <p>
                                                        Publisher:{' '}
                                                        <span className="font-medium text-[#F4DCE3]">
                                                            {row.publisher &&
                                                                typeof row.publisher === 'object'
                                                                ? String(
                                                                    (
                                                                        row.publisher as Record<
                                                                            string,
                                                                            unknown
                                                                        >
                                                                    ).publisher_name ?? '—',
                                                                )
                                                                : '—'}
                                                        </span>
                                                    </p>

                                                    <p>
                                                        Publication year:{' '}
                                                        <span className="font-medium text-[#F4DCE3]">
                                                            {String(
                                                                row.publication_year ?? '—',
                                                            )}
                                                        </span>
                                                    </p>

                                                    <p className="text-[#E0B9C6]">
                                                        {availability.label}
                                                    </p>
                                                </div>

                                                {/* Card Actions */}
                                                <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-[#A96A80]/25 pt-3">
                                                    <Link
                                                        href={route(
                                                            routes.show,
                                                            row.id as string | number,
                                                        )}
                                                        className="inline-flex items-center gap-2 text-sm font-semibold text-[#E6A6BA] transition hover:text-white"
                                                    >
                                                        View details
                                                        <ArrowRight className="size-4 transition group-hover:translate-x-1" />
                                                    </Link>

                                                    <div className="flex items-center gap-1">
                                                        {!canManage &&
                                                            availability.available && (
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        addToCart(row.id)
                                                                    }
                                                                    title="Add to Cart"
                                                                    className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#FCE9ED] px-3 text-xs font-semibold text-[#541F32] transition hover:bg-white"
                                                                >
                                                                    <ShoppingCart className="size-4" />
                                                                    Add to Cart
                                                                </button>
                                                            )}

                                                        <ActionButtons row={row} />
                                                    </div>
                                                </div>
                                            </div>
                                        </article>
                                    );
                                })}
                            </div>
                        ) : (
                            <div className="rounded-3xl border border-dashed border-border bg-card px-6 py-16 text-center">
                                <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
                                    <BookOpen className="size-7" />
                                </div>

                                <h3 className="mt-5 font-serif text-2xl text-foreground">
                                    No books found
                                </h3>

                                <p className="mt-2 text-sm text-muted-foreground">
                                    Try another search or check back later
                                    for new additions.
                                </p>
                            </div>
                        )}
                    </section>
                ) : (
                    /* Generic Resource Table */
                    <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
                        <div className="hidden overflow-x-auto xl:block">
                            <table className="w-full min-w-[640px] text-left text-sm">
                                <thead className="border-b border-border bg-muted text-muted-foreground">
                                    <tr>
                                        {columns.map((column) => (
                                            <th
                                                key={column.key}
                                                className="px-5 py-4 font-semibold"
                                            >
                                                {column.label}
                                            </th>
                                        ))}

                                        <th className="px-5 py-4 text-right font-semibold">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-border">
                                    {rows.map((row, index) => (
                                        <tr
                                            key={String(row.id ?? index)}
                                            className="transition hover:bg-accent/50"
                                        >
                                            {columns.map((column) => (
                                                <td
                                                    key={column.key}
                                                    className="px-5 py-4 text-card-foreground"
                                                >
                                                    {column.render
                                                        ? column.render(row)
                                                        : (ratingValue(row, column.key) ??
                                                            cellValue(row, column.key))}
                                                </td>
                                            ))}

                                            <td className="px-5 py-3">
                                                <div className="flex justify-end">
                                                    <ActionButtons row={row} />
                                                </div>
                                            </td>
                                        </tr>
                                    ))}

                                    {rows.length === 0 && (
                                        <tr>
                                            <td
                                                colSpan={columns.length + 1}
                                                className="px-5 py-16 text-center text-muted-foreground"
                                            >
                                                No records found.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>

                        <div className="grid gap-3 p-4 xl:hidden">
                            {rows.map((row, index) => (
                                <article
                                    key={String(row.id ?? index)}
                                    className="min-w-0 rounded-xl border border-border bg-background p-4"
                                >
                                    <dl className="space-y-3">
                                        {columns.map((column) => (
                                            <div
                                                key={column.key}
                                                className="grid min-w-0 gap-1 sm:grid-cols-[minmax(8rem,auto)_1fr] sm:gap-4"
                                            >
                                                <dt className="text-xs font-semibold text-muted-foreground">
                                                    {column.label}
                                                </dt>

                                                <dd className="min-w-0 break-words text-sm text-card-foreground">
                                                    {column.render
                                                        ? column.render(row)
                                                        : (ratingValue(row, column.key) ??
                                                            cellValue(row, column.key))}
                                                </dd>
                                            </div>
                                        ))}
                                    </dl>

                                    <div className="mt-4 flex justify-end border-t border-border pt-3">
                                        <ActionButtons row={row} />
                                    </div>
                                </article>
                            ))}

                            {rows.length === 0 && (
                                <p className="px-2 py-10 text-center text-sm text-muted-foreground">
                                    No records found.
                                </p>
                            )}
                        </div>
                    </section>
                )}

                {/* Pagination */}
                {links.length > 0 && (
                    <nav
                        aria-label="Pagination"
                        className="flex flex-wrap items-center justify-center gap-2 pt-2"
                    >
                        {links.map((link, index) =>
                            link.url ? (
                                <Link
                                    key={`${link.label}-${index}`}
                                    href={paginationHref(link.url)}
                                    preserveScroll
                                    className={`flex min-h-10 min-w-10 items-center justify-center rounded-xl border px-3 text-sm font-medium transition ${link.active
                                        ? 'border-primary bg-primary text-primary-foreground'
                                        : 'border-border bg-card text-muted-foreground hover:border-primary hover:bg-accent hover:text-accent-foreground'
                                        }`}
                                >
                                    {link.label
                                        .replace(/&laquo;|&raquo;/g, '')
                                        .trim()}
                                </Link>
                            ) : (
                                <span
                                    key={`${link.label}-${index}`}
                                    aria-disabled="true"
                                    className="flex min-h-10 min-w-10 items-center justify-center rounded-xl border border-border bg-card px-3 text-sm font-medium text-muted-foreground opacity-40"
                                >
                                    {link.label
                                        .replace(/&laquo;|&raquo;/g, '')
                                        .trim()}
                                </span>
                            ),
                        )}
                    </nav>
                )}
            </main>
        </AppLayout>
    );
}