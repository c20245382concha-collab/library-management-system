import { usePage } from '@inertiajs/react';
import { CheckCircle2, CircleAlert } from 'lucide-react';
import { useEffect, useState } from 'react';

import { type SharedData } from '@/types';

interface Toast {
    message: string;
    type: 'success' | 'error';
}

export default function FlashToast() {
    const page = usePage<SharedData>();
    const { flash, errors } = page.props;
    const firstError = Object.values(errors ?? {})[0];
    const validationError = Array.isArray(firstError)
        ? firstError[0]
        : firstError;
    const message = flash?.error ?? validationError ?? flash?.success;
    const type = flash?.error || validationError ? 'error' : 'success';
    const [toast, setToast] = useState<Toast | null>(null);

    useEffect(() => {
        setToast(message ? { message, type } : null);
    }, [page, message, type]);

    useEffect(() => {
        if (!toast) return;

        const timeout = window.setTimeout(() => setToast(null), 3000);

        return () => window.clearTimeout(timeout);
    }, [toast]);

    if (!toast) return null;

    return (
        <div
            role={toast.type === 'error' ? 'alert' : 'status'}
            className="fixed right-5 top-5 z-[100] flex w-[calc(100%-2.5rem)] max-w-sm items-center gap-3 rounded-2xl border border-border bg-card px-5 py-4 text-card-foreground shadow-xl animate-in slide-in-from-top-3 duration-300"
        >
            <div
                className={`flex size-10 shrink-0 items-center justify-center rounded-full ${
                    toast.type === 'success'
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-red-100 text-red-700'
                }`}
            >
                {toast.type === 'success' ? (
                    <CheckCircle2 className="size-5" />
                ) : (
                    <CircleAlert className="size-5" />
                )}
            </div>

            <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-foreground">
                    {toast.type === 'success' ? 'Success' : 'Unable to complete action'}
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
    );
}
