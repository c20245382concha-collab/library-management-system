import AppLayout from '@/layouts/app-layout';
import ConfirmationDialog from '@/components/confirmation-dialog';
import { paginationHref } from '@/lib/pagination';
import { Head, Link, router } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import {
    ArrowRight,
    BookOpen,
    CheckCircle2,
    Eye,
    RectangleHorizontal,
    RectangleVertical,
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

type BookView = 'compact' | 'comfortable';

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
        path === 'bio' ||
        path === 'description'
    ) {
        const text = String(value);
        const limit = path === 'description' ? 150 : 100;

        return text.length > limit
            ? `${text.slice(0, limit).trim()}...`
            : text;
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
    const [borrowingBookId, setBorrowingBookId] = useState<
        string | number | null
    >(null);

    const [bookView, setBookView] = useState<BookView>('compact');
    const [viewLoaded, setViewLoaded] = useState(false);

    useEffect(() => {
        const savedView = localStorage.getItem('abcl-book-view');

        if (savedView === 'compact' || savedView === 'comfortable') {
            setBookView(savedView);
        }

        setViewLoaded(true);
    }, []);

    useEffect(() => {
        if (viewLoaded) {
            localStorage.setItem('abcl-book-view', bookView);
        }
    }, [bookView, viewLoaded]);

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

        router.delete(route(routes.delete, id), {
            onSuccess: () => router.reload(),
        });
    }

    function addToCart(id: unknown) {
        if (typeof id !== 'string' && typeof id !== 'number') {
            return;
        }

        router.post(
            route('cart.store', id),
            {},
            {
                preserveScroll: true,
                preserveState: true,
            },
        );
    }

    function requestBook(id: unknown) {
        if (typeof id !== 'string' && typeof id !== 'number') {
            return;
        }

        setBorrowingBookId(id);

        router.post(
            route('borrowing-requests.book', id),
            {},
            {
                preserveScroll: true,
                onFinish: () => setBorrowingBookId(null),
            },
        );
    }

    function ActionButtons({ row }: { row: Row }) {
        return (
            <div className="flex items-center gap-1">
                {canShow && !(isBookCatalogue && !canManage) && (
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

                        <ConfirmationDialog
                            title={`Delete this ${title.toLowerCase().replace(/s$/, '')}?`}
                            description="This action cannot be undone. Are you sure you want to permanently delete this record?"
                            confirmLabel="Delete"
                            onConfirm={() => deleteItem(row.id)}
                        >
                            <button
                                type="button"
                                aria-label={`Delete ${title}`}
                                title="Delete"
                                className="flex size-9 items-center justify-center rounded-xl text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive"
                            >
                                <Trash2 className="size-4" />
                            </button>
                        </ConfirmationDialog>
                    </>
                )}
            </div>
        );
    }

    return (
        <AppLayout>
            <Head title={title} />

            <main className="min-h-screen space-y-7 bg-background p-4 text-foreground transition-colors duration-300 sm:p-6 lg:p-8">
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

                    {/* Book Display Selector */}
                    {isBookCatalogue && (
                        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#8E5368]/30 bg-card p-3">
                            <div>
                                <p className="text-sm font-semibold text-foreground">
                                    Book Display
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    Choose your preferred card layout.
                                </p>
                            </div>

                            <div className="flex items-center gap-1 rounded-xl border border-border bg-background p-1">
                                <button
                                    type="button"
                                    onClick={() => setBookView('compact')}
                                    aria-pressed={bookView === 'compact'}
                                    className={`inline-flex h-9 items-center gap-2 rounded-lg px-3 text-xs font-semibold transition ${
                                        bookView === 'compact'
                                            ? 'bg-[#762F43] text-white shadow-sm'
                                            : 'text-muted-foreground hover:bg-accent'
                                    }`}
                                >
                                    <RectangleHorizontal className="size-4" />
                                    Horizontal
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setBookView('comfortable')}
                                    aria-pressed={bookView === 'comfortable'}
                                    className={`inline-flex h-9 items-center gap-2 rounded-lg px-3 text-xs font-semibold transition ${
                                        bookView === 'comfortable'
                                            ? 'bg-[#762F43] text-white shadow-sm'
                                            : 'text-muted-foreground hover:bg-accent'
                                    }`}
                                >
                                    <RectangleVertical className="size-4" />
                                    Vertical
                                </button>
                            </div>
                        </div>
                    )}
                </section>

                {/* Book Catalogue */}
                {isBookCatalogue ? (
                    <section>
                        {rows.length > 0 ? (
                            <div
                                className={`grid items-stretch ${
                                    bookView === 'compact'
                                        ? 'grid-cols-1 gap-3 lg:grid-cols-2'
                                        : 'gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
                                }`}
                            >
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

                                    const compact = bookView === 'compact';

                                    return (
                                        <article
                                            key={String(row.id ?? index)}
                                            className={`group flex min-w-0 overflow-hidden border border-[#8E5368]/40 bg-gradient-to-b from-[#321D28] to-[#24171E] shadow-[0_8px_24px_rgba(40,10,25,0.20)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_14px_30px_rgba(40,10,25,0.32)] ${
                                                compact
                                                    ? 'min-h-[190px] flex-row rounded-xl'
                                                    : 'h-full flex-col rounded-[1.5rem]'
                                            }`}
                                        >
                                            {/* Book Cover */}
                                            <div
                                                className={`relative flex shrink-0 items-center justify-center overflow-hidden ${
                                                    compact
                                                        ? 'min-h-[190px] w-32 p-3 sm:w-40 md:w-44'
                                                        : 'h-64 w-full p-5'
                                                }`}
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
                                                <div className="pointer-events-none absolute -right-12 -top-16 size-48 rounded-full border border-[#F4C9D2]/10" />
                                                <div className="pointer-events-none absolute -right-7 -top-11 size-36 rounded-full border border-[#F4C9D2]/10" />
                                                <div className="pointer-events-none absolute -bottom-16 -left-12 size-48 rounded-full border border-[#F4C9D2]/10" />

                                                <div className="pointer-events-none absolute bottom-5 left-1/2 h-12 w-36 -translate-x-1/2 rounded-full bg-[#E5A7BA]/20 blur-2xl" />

                                                {image ? (
                                                    <img
                                                        src={image}
                                                        alt={`Cover of ${String(row.title ?? 'book')}`}
                                                        className={`relative z-10 object-contain drop-shadow-[0_15px_12px_rgba(0,0,0,0.45)] transition duration-500 group-hover:scale-105 group-hover:-translate-y-1 ${
                                                            compact
                                                                ? 'h-[150px] max-w-[85%]'
                                                                : 'h-full max-w-[65%]'
                                                        }`}
                                                        loading="lazy"
                                                    />
                                                ) : (
                                                    <div
                                                        className={`relative z-10 flex flex-col items-center justify-between rounded-sm border border-[#D9A5B5]/60 bg-gradient-to-br from-[#75364F] via-[#541F32] to-[#321725] text-center text-[#FCE9ED] shadow-[0_15px_20px_rgba(0,0,0,0.35)] ${
                                                            compact
                                                                ? 'h-[150px] w-[85%] p-2'
                                                                : 'h-full w-[65%] p-5'
                                                        }`}
                                                    >
                                                        <div className="h-1 w-9 bg-[#DFAAB8]" />

                                                        <div>
                                                            <BookOpen
                                                                className={`mx-auto opacity-80 ${
                                                                    compact
                                                                        ? 'size-6'
                                                                        : 'size-8'
                                                                }`}
                                                            />

                                                            <p
                                                                className={`mt-2 line-clamp-3 font-serif leading-tight ${
                                                                    compact
                                                                        ? 'text-xs'
                                                                        : 'text-xl'
                                                                }`}
                                                            >
                                                                {String(
                                                                    row.title ?? 'Library Book',
                                                                )}
                                                            </p>
                                                        </div>

                                                        <span className="text-[8px] font-semibold uppercase tracking-[0.15em]">
                                                            ABCL Library
                                                        </span>
                                                    </div>
                                                )}

                                                {/* Availability Badge */}
                                                <div
                                                    className={`absolute z-20 ${
                                                        compact
                                                            ? 'right-1.5 top-1.5'
                                                            : 'right-4 top-4'
                                                    }`}
                                                >
                                                    <span
                                                        className={`inline-flex items-center gap-1 rounded-full border font-semibold shadow-md backdrop-blur-sm ${
                                                            compact
                                                                ? 'px-2 py-1 text-[9px]'
                                                                : 'px-3 py-1.5 text-[10px]'
                                                        } ${
                                                            availability.available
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

                                                {!compact && (
                                                    <div className="absolute bottom-2 left-3 right-3 flex items-center justify-center gap-2 opacity-40">
                                                        <span className="h-px flex-1 bg-[#E9B6C5]" />
                                                        <span className="size-1.5 rotate-45 border border-[#E9B6C5]" />
                                                        <span className="h-px flex-1 bg-[#E9B6C5]" />
                                                    </div>
                                                )}
                                            </div>

                                            {/* Book Information */}
                                            <div
                                                className={`flex min-w-0 flex-1 flex-col ${
                                                    compact
                                                        ? 'justify-center p-3 sm:p-4'
                                                        : 'p-5'
                                                }`}
                                            >
                                                {/* Genres */}
                                                <div
                                                    className={`flex flex-wrap gap-1.5 ${
                                                        compact ? 'min-h-5' : 'min-h-6'
                                                    }`}
                                                >
                                                    {genres.slice(0, 2).map((genre) => (
                                                        <span
                                                            key={genre}
                                                            className={`rounded-full border border-[#A96A80]/30 bg-[#6B344B]/40 font-semibold text-[#F0C7D3] ${
                                                                compact
                                                                    ? 'px-1.5 py-0.5 text-[8px]'
                                                                    : 'px-2.5 py-1 text-[10px]'
                                                            }`}
                                                        >
                                                            {genre}
                                                        </span>
                                                    ))}
                                                </div>

                                                {/* Title */}
                                                <h3
                                                    className={`line-clamp-2 break-words font-serif leading-snug text-[#FCE9ED] ${
                                                        compact
                                                            ? 'mt-1.5 text-base'
                                                            : 'mt-3 min-h-[2.5em] text-xl'
                                                    }`}
                                                >
                                                    {String(
                                                        row.title ?? 'Untitled Book',
                                                    )}
                                                </h3>

                                                {/* Author */}
                                                <p
                                                    className={`line-clamp-1 break-words text-[#D3B7C1] ${
                                                        compact
                                                            ? 'mt-1 text-xs'
                                                            : 'mt-2 text-sm'
                                                    }`}
                                                >
                                                    {row.author &&
                                                    typeof row.author === 'object'
                                                        ? `By ${String((row.author as Record<string, unknown>).name ?? 'Unknown author')}`
                                                        : 'Author information unavailable'}
                                                </p>

                                                {/* Book Information */}
                                                <div
                                                    className={`space-y-1 border-t border-[#A96A80]/25 text-[#C9AAB6] ${
                                                        compact
                                                            ? 'mt-2 pt-2 text-[10px]'
                                                            : 'mt-4 pt-3 text-xs'
                                                    }`}
                                                >
                                                    <p className="line-clamp-1 break-words">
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
                                                <div
                                                    className={`mt-auto border-t border-[#A96A80]/25 ${
                                                        compact ? 'pt-2' : 'pt-3'
                                                    }`}
                                                >
                                                    {!canManage ? (
                                                        <div
                                                            className={`grid gap-1.5 ${
                                                                compact
                                                                    ? 'grid-cols-3'
                                                                    : 'grid-cols-2'
                                                            }`}
                                                        >
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    requestBook(row.id)
                                                                }
                                                                disabled={
                                                                    !availability.available ||
                                                                    borrowingBookId === row.id
                                                                }
                                                                className={`inline-flex min-w-0 items-center justify-center gap-1 rounded-lg bg-[#FCE9ED] font-bold text-[#541F32] shadow-sm transition hover:bg-white hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50 ${
                                                                    compact
                                                                        ? 'h-9 px-2 text-[10px]'
                                                                        : 'h-10 px-2 text-xs'
                                                                }`}
                                                            >
                                                                <BookOpen className="size-3.5 shrink-0" />
                                                                <span>Borrow</span>
                                                            </button>

                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    addToCart(row.id)
                                                                }
                                                                disabled={!availability.available}
                                                                className={`inline-flex min-w-0 items-center justify-center gap-1 rounded-lg border border-[#E6A6BA]/60 bg-[#6B344B]/40 font-bold text-[#FCE9ED] transition hover:border-[#F4C9D2] hover:bg-[#8A435F] disabled:cursor-not-allowed disabled:opacity-50 ${
                                                                    compact
                                                                        ? 'h-9 px-2 text-[10px]'
                                                                        : 'h-10 px-2 text-xs'
                                                                }`}
                                                            >
                                                                <ShoppingCart className="size-3.5 shrink-0" />
                                                                <span className="whitespace-nowrap">
                                                                    Add to Cart
                                                                </span>
                                                            </button>

                                                            <Link
                                                                href={route(
                                                                    routes.show,
                                                                    row.id as string | number,
                                                                )}
                                                                className={`inline-flex min-w-0 items-center justify-center gap-1.5 rounded-lg border border-[#E6A6BA]/60 font-bold text-[#F4DCE3] transition hover:bg-white/10 hover:text-white ${
                                                                    compact
                                                                        ? 'h-9 px-2 text-[10px]'
                                                                        : 'col-span-2 h-10 px-3 text-xs'
                                                                }`}
                                                            >
                                                                <Eye className="size-3.5 shrink-0" />
                                                                <span>View Details</span>
                                                            </Link>
                                                        </div>
                                                    ) : (
                                                        <Link
                                                            href={route(
                                                                routes.show,
                                                                row.id as string | number,
                                                            )}
                                                            className={`inline-flex items-center gap-1 font-semibold text-[#E6A6BA] transition hover:text-white ${
                                                                compact
                                                                    ? 'text-xs'
                                                                    : 'text-sm'
                                                            }`}
                                                        >
                                                            View details
                                                            <ArrowRight className="size-4 transition group-hover:translate-x-1" />
                                                        </Link>
                                                    )}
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
                ) : isAuthorResource ? (
                    /* Authors Page - Author Cards */
                    <section>
                        {rows.length > 0 ? (
                            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                                {rows.map((row, index) => {
                                    const authorName = String(
                                        row.name ??
                                            row.author_name ??
                                            'Unknown Author',
                                    );

                                    const biography = String(
                                        getValue(row, 'profile.bio') ??
                                            getValue(row, 'author_profile.bio') ??
                                            row.bio ??
                                            'No biography available for this author yet.',
                                    );

                                    const initials = authorName
                                        .split(' ')
                                        .filter(Boolean)
                                        .slice(0, 2)
                                        .map((part) =>
                                            part.charAt(0).toUpperCase(),
                                        )
                                        .join('');

                                    return (
                                        <article
                                            key={String(row.id ?? index)}
                                            className="group relative flex min-w-0 flex-col overflow-hidden rounded-2xl border border-[#8E5368]/30 bg-card shadow-sm transition duration-300 hover:-translate-y-1 hover:border-[#A3264B]/50 hover:shadow-lg"
                                        >
                                            {/* Decorative Header */}
                                            <div className="relative h-28 overflow-hidden bg-gradient-to-br from-[#541F32] via-[#762F43] to-[#A3264B]">
                                                <div className="absolute -right-8 -top-12 size-40 rounded-full border-[18px] border-white/5" />
                                                <div className="absolute -bottom-16 -left-8 size-40 rounded-full border border-white/10" />
                                                <div className="absolute right-12 top-5 size-16 rounded-full bg-white/5 blur-xl" />

                                                <div className="absolute left-5 top-5">
                                                    <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/90 backdrop-blur-sm">
                                                        ABCL Author
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Author Avatar */}
                                            <div className="relative z-10 -mt-12 px-5">
                                                <div className="flex size-24 items-center justify-center rounded-2xl border-4 border-card bg-gradient-to-br from-[#FCE9ED] to-[#E6A6BA] text-3xl font-bold text-[#541F32] shadow-md">
                                                    {initials || 'A'}
                                                </div>
                                            </div>

                                            {/* Author Information */}
                                            <div className="flex flex-1 flex-col px-5 pb-5 pt-4">
                                                <div>
                                                    <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-primary">
                                                        Library Contributor
                                                    </p>

                                                    <h3 className="mt-1 break-words font-serif text-xl font-semibold text-card-foreground">
                                                        {authorName}
                                                    </h3>

                                                    <div className="mt-3 h-px w-12 bg-[#A3264B]/60" />

                                                    <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                                        Biography
                                                    </p>

                                                    <p className="mt-2 min-h-[4.5rem] whitespace-pre-line break-words text-sm leading-6 text-muted-foreground">
                                                        {biography.length > 180
                                                            ? `${biography.slice(0, 180).trim()}...`
                                                            : biography}
                                                    </p>
                                                </div>

                                                {/* Author Actions */}
                                                <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
                                                    <span className="text-xs text-muted-foreground">
                                                        Author profile
                                                    </span>

                                                    {!canManage && canShow ? (
                                                        <Link
                                                            href={route(
                                                                routes.show,
                                                                row.id as string | number,
                                                            )}
                                                            className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-primary transition hover:bg-accent hover:text-accent-foreground"
                                                        >
                                                            View details
                                                            <ArrowRight className="size-4 transition group-hover:translate-x-1" />
                                                        </Link>
                                                    ) : (
                                                        <ActionButtons row={row} />
                                                    )}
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
                                    No authors found
                                </h3>

                                <p className="mt-2 text-sm text-muted-foreground">
                                    Try another search or add a new author to your library.
                                </p>
                            </div>
                        )}
                    </section>
                ) : isGenreResource ? (
                    /* Genres Page - Genre Cards with Cover Images */
                    <section>
                        {rows.length > 0 ? (
                            <div className="grid items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                                {rows.map((row, index) => {
                                    const genreName = String(
                                        row.genre_name ??
                                            row.name ??
                                            'Untitled Genre',
                                    );
                                    const genreDescription =
                                        typeof row.description === 'string'
                                            ? row.description
                                            : '';

                                    const genreImage = getCoverImage(
                                        row.cover_image_url,
                                    );

                                    return (
                                        <article
                                            key={String(row.id ?? index)}
                                            className="group relative flex min-h-[230px] min-w-0 flex-col justify-between overflow-hidden rounded-2xl border border-[#8E5368]/35 bg-[#321D28] shadow-sm transition duration-300 hover:-translate-y-1 hover:border-[#A3264B]/60 hover:shadow-[0_14px_30px_rgba(84,31,50,0.25)]"
                                        >
                                            {/* Genre Cover Image / Fallback */}
                                            <div
                                                className="absolute inset-0 bg-gradient-to-br from-[#541F32] via-[#762F43] to-[#A3264B] bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
                                                style={
                                                    genreImage
                                                        ? {
                                                              backgroundImage: `url("${genreImage}")`,
                                                          }
                                                        : undefined
                                                }
                                            />

                                            {/* Image Overlay */}
                                            <div className="absolute inset-0 bg-gradient-to-t from-[#241019]/95 via-[#321725]/45 to-[#541F32]/20" />

                                            {/* Decorative Elements */}
                                            <div className="pointer-events-none absolute -right-10 -top-14 size-40 rounded-full border-[18px] border-white/10 transition-transform duration-500 group-hover:scale-110" />
                                            <div className="pointer-events-none absolute -bottom-16 -left-10 size-40 rounded-full border border-white/10" />

                                            {/* Genre Name */}
                                            <div className="relative z-10 flex min-h-[175px] flex-1 flex-col items-start justify-end p-5 sm:p-6">
                                                <h3 className="w-full break-words font-serif text-xl font-semibold leading-snug text-white drop-shadow-lg sm:text-2xl">
                                                    {genreName}
                                                </h3>
                                                {genreDescription && (
                                                    <p className="mt-2 line-clamp-3 text-sm leading-5 text-white/80">
                                                        {genreDescription}
                                                    </p>
                                                )}
                                            </div>

                                            {/* Genre Actions */}
                                            <div className="relative z-10 flex items-center justify-end border-t border-white/15 bg-[#241019]/55 px-4 py-2 backdrop-blur-sm">
                                                {!canManage && canShow ? (
                                                    <Link
                                                        href={route(
                                                            routes.show,
                                                            row.id as string | number,
                                                        )}
                                                        className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-white transition hover:bg-white/10"
                                                    >
                                                        View details
                                                        <ArrowRight className="size-4 transition group-hover:translate-x-1" />
                                                    </Link>
                                                ) : (
                                                    <ActionButtons row={row} />
                                                )}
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
                                    No genres found
                                </h3>

                                <p className="mt-2 text-sm text-muted-foreground">
                                    Try another search or add a new genre to your library.
                                </p>
                            </div>
                        )}
                    </section>
                ) : (
                    /* Generic Resource Table */
                    <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
                        <div className="hidden overflow-x-auto xl:block">
                            <table
                                className={`w-full text-left text-sm ${
                                    isPublisherResource
                                        ? 'table-fixed'
                                        : 'min-w-[640px]'
                                }`}
                            >
                                {isPublisherResource && (
                                    <colgroup>
                                        <col style={{ width: '28%' }} />
                                        <col style={{ width: '57%' }} />
                                        <col style={{ width: '15%' }} />
                                    </colgroup>
                                )}

                                <thead className="border-b border-border bg-muted text-muted-foreground">
                                    <tr>
                                        {columns.map((column) => (
                                            <th
                                                key={column.key}
                                                className={`px-5 py-4 font-semibold ${
                                                    isPublisherResource
                                                        ? 'whitespace-normal'
                                                        : ''
                                                }`}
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
                                                    className={`px-5 py-4 text-card-foreground ${
                                                        isPublisherResource
                                                            ? 'min-w-0 whitespace-normal [overflow-wrap:anywhere] leading-6'
                                                            : ''
                                                    }`}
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

                                                <dd className="min-w-0 break-words text-sm text-card-foreground [overflow-wrap:anywhere]">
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
                                    className={`flex min-h-10 min-w-10 items-center justify-center rounded-xl border px-3 text-sm font-medium transition ${
                                        link.active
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
