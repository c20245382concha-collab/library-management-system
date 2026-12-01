import AppLayout from '@/layouts/app-layout';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';

interface AuthUser {
    id: number;
    name: string;
    email: string;
}

interface CustomPageProps {
    [key: string]: unknown;
    auth: {
        user: AuthUser;
    };
}

export default function Create() {
    const { auth } = usePage<CustomPageProps>().props;

    const { data, setData, post, processing, errors } = useForm({
        name: auth.user.name,
        email: auth.user.email,
        rating: 5,
        feedback: '',
    });

    function submit(e: React.FormEvent) {
        e.preventDefault();
        post(route('system-reviews.store'), {
            onSuccess: () => router.reload(),
        });
    }

    return (
        <AppLayout>
            <Head title="Add System Review" />

            <main className="min-h-screen bg-background p-6">
                <div className="mx-auto max-w-3xl space-y-6">
                    <header className="rounded-3xl bg-[#541F32] p-8 text-white">
                        <h1 className="font-serif text-3xl">
                            Add System Review
                        </h1>
                        <p className="mt-2 text-white/75">
                            Enter your feedback and rating.
                        </p>
                    </header>

                    <form
                        onSubmit={submit}
                        className="space-y-5 rounded-2xl border border-border bg-card p-6 shadow-sm"
                    >
                        {/* Name - Read Only */}
                        <div>
                            <label className="mb-2 block text-sm font-medium">
                                Name
                            </label>
                            <input
                                type="text"
                                value={auth.user.name}
                                readOnly
                                className="w-full rounded-xl border border-input bg-muted p-3 text-muted-foreground cursor-not-allowed"
                            />
                        </div>

                        {/* Email - Read Only */}
                        <div>
                            <label className="mb-2 block text-sm font-medium">
                                Email
                            </label>
                            <input
                                type="email"
                                value={auth.user.email}
                                readOnly
                                className="w-full rounded-xl border border-input bg-muted p-3 text-muted-foreground cursor-not-allowed"
                            />
                        </div>

                        {/* Rating */}
                        <div>
                            <label className="mb-2 block text-sm font-medium">
                                Rating
                            </label>

                            <div className="flex items-center gap-2">
                                {[1, 2, 3, 4, 5].map((number) => (
                                    <button
                                        key={number}
                                        type="button"
                                        onClick={() => setData('rating', number)}
                                        className={`text-4xl transition-all duration-200 hover:scale-110 ${
                                            data.rating >= number
                                                ? 'text-yellow-400'
                                                : 'text-gray-300'
                                        }`}
                                        aria-label={`Rate ${number} stars`}
                                    >
                                        ★
                                    </button>
                                ))}

                                <span className="ml-2 text-sm font-medium text-muted-foreground">
                                    {data.rating} / 5
                                </span>
                            </div>

                            {errors.rating && (
                                <p className="mt-1 text-sm text-red-500">
                                    {errors.rating}
                                </p>
                            )}
                        </div>

                        {/* Feedback */}
                        <div>
                            <label className="mb-2 block text-sm font-medium">
                                Feedback
                            </label>
                            <textarea
                                value={data.feedback}
                                onChange={e => setData('feedback', e.target.value)}
                                rows={5}
                                className="w-full rounded-xl border border-input bg-background p-3"
                                placeholder="Enter your feedback..."
                                required
                            />
                            {errors.feedback && (
                                <p className="mt-1 text-sm text-red-500">
                                    {errors.feedback}
                                </p>
                            )}
                        </div>

                        <div className="flex justify-end gap-3">
                            <Link
                                href={route('system-reviews.index')}
                                className="rounded-xl border px-5 py-3 text-sm"
                            >
                                Cancel
                            </Link>

                            <button
                                type="submit"
                                disabled={processing}
                                className="rounded-xl bg-[#541F32] px-6 py-3 text-sm font-semibold text-white hover:bg-[#713047] disabled:opacity-50"
                            >
                                {processing ? 'Saving...' : 'Save Review'}
                            </button>
                        </div>
                    </form>
                </div>
            </main>
        </AppLayout>
    );
}
