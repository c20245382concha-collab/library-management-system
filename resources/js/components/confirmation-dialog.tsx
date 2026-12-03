import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AlertTriangle } from 'lucide-react';
import type { ReactElement } from 'react';

interface ConfirmationDialogProps {
    title: string;
    description: string;
    confirmLabel: string;
    destructive?: boolean;
    onConfirm: () => void;
    children: ReactElement;
}

export default function ConfirmationDialog({ title, description, confirmLabel, destructive = true, onConfirm, children }: ConfirmationDialogProps) {
    return (
        <Dialog>
            <DialogTrigger asChild>{children}</DialogTrigger>
            <DialogContent className="border-border bg-card max-w-md rounded-2xl p-6 shadow-2xl">
                <div className="flex items-start gap-4 pr-6">
                    <div className="bg-destructive/10 text-destructive flex size-11 shrink-0 items-center justify-center rounded-full">
                        <AlertTriangle className="size-5" />
                    </div>
                    <div className="space-y-2">
                        <DialogTitle className="text-card-foreground font-serif text-xl">{title}</DialogTitle>
                        <DialogDescription className="leading-6">{description}</DialogDescription>
                    </div>
                </div>

                <DialogFooter className="mt-3 gap-2 sm:gap-2">
                    <DialogClose asChild>
                        <button
                            type="button"
                            className="border-border bg-background text-foreground hover:bg-accent inline-flex h-10 items-center justify-center rounded-xl border px-4 text-sm font-semibold transition"
                        >
                            Cancel
                        </button>
                    </DialogClose>
                    <DialogClose asChild>
                        <button
                            type="button"
                            onClick={onConfirm}
                            className={`inline-flex h-10 items-center justify-center rounded-xl px-4 text-sm font-semibold text-white transition ${
                                destructive ? 'bg-destructive hover:bg-destructive/90' : 'bg-primary hover:bg-primary/90'
                            }`}
                        >
                            {confirmLabel}
                        </button>
                    </DialogClose>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
