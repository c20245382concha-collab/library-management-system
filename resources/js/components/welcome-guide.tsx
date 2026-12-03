import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogTitle } from '@/components/ui/dialog';
import { router, usePage } from '@inertiajs/react';
import { BookMarked, BookOpen, LayoutDashboard, ShieldCheck, ShoppingCart, UserRound } from 'lucide-react';
import { useEffect, useState } from 'react';
import { type SharedData } from '@/types';

interface GuidePageProps extends SharedData {
    showWelcomeGuide: boolean;
}

export function WelcomeGuide() {
    const { auth, showWelcomeGuide } = usePage<GuidePageProps>().props;
    const [open, setOpen] = useState(showWelcomeGuide);
    const role = auth.user.role;
    const isAdmin =
        typeof role === 'object' &&
        role !== null &&
        'role_name' in role &&
        role.role_name === 'Admin/Librarian';

    useEffect(() => {
        const openGuide = () => setOpen(true);

        window.addEventListener('open-user-guide', openGuide);

        return () => {
            window.removeEventListener('open-user-guide', openGuide);
        };
    }, []);

    const guideSections = [
        {
            title: 'Find books',
            description: 'Browse the catalogue and use search to find a title, author, or genre.',
            icon: BookOpen,
        },
        ...(isAdmin
            ? [
                {
                    title: 'Manage the library',
                    description: 'Use the sidebar to manage books, authors, publishers, genres, and members.',
                    icon: ShieldCheck,
                },
                {
                    title: 'Process requests',
                    description: 'Review borrowing requests and update them as books are issued or returned.',
                    icon: BookMarked,
                },
            ]
            : [
                {
                    title: 'Borrow books',
                    description: 'Add books to your cart, submit a borrowing request, and follow its status in My Requests.',
                    icon: ShoppingCart,
                },
            ]),
        {
            title: 'Your account',
            description: 'Open your profile menu at the bottom of the sidebar to manage your account or sign out.',
            icon: UserRound,
        },
    ];

    function finishGuide() {
        if (!showWelcomeGuide) {
            setOpen(false);
            return;
        }

        router.post(
            route('user-guide.dismiss'),
            {},
            {
                preserveScroll: true,
                onSuccess: () => setOpen(false),
            },
        );
    }


    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent className="border-border bg-card text-card-foreground flex max-h-[85dvh] max-w-xl flex-col overflow-hidden rounded-2xl p-0 shadow-2xl">

                {/* Scrollable content */}
                <div className="min-h-0 flex-1 overflow-y-auto p-6 sm:p-8 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">

                    <div className="flex items-start gap-4 pr-6">
                        <div className="bg-primary/10 text-primary flex size-12 shrink-0 items-center justify-center rounded-2xl">
                            <LayoutDashboard className="size-6" />
                        </div>

                        <div className="space-y-2">
                            <DialogTitle className="font-serif text-2xl">
                                {showWelcomeGuide ? 'Welcome to your library' : 'ABCL Library guide'}
                            </DialogTitle>

                            <DialogDescription className="leading-6">
                                {isAdmin
                                    ? 'Here are a few tips for managing the library and helping members.'
                                    : 'Here are a few tips to help you find and borrow books.'}
                            </DialogDescription>
                        </div>
                    </div>

                    <div className="mt-6 grid gap-3">
                        {guideSections.map(({ title, description, icon: Icon }) => (
                            <div
                                key={title}
                                className="border-border bg-background flex gap-3 rounded-xl border p-4"
                            >
                                <div className="bg-primary/10 text-primary flex size-9 shrink-0 items-center justify-center rounded-lg">
                                    <Icon className="size-4" />
                                </div>

                                <div>
                                    <h3 className="text-sm font-semibold">{title}</h3>
                                    <p className="text-muted-foreground mt-1 text-sm leading-5">
                                        {description}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>

                    <p className="text-muted-foreground mt-5 text-sm">
                        You can reopen this guide anytime with the ? button in the top bar.
                    </p>
                </div>

                {/* Footer stays visible */}
                <DialogFooter className="border-border shrink-0 border-t px-6 py-4 sm:px-8">
                    <Button type="button" onClick={finishGuide}>
                        {showWelcomeGuide ? 'Get started' : 'Close guide'}
                    </Button>
                </DialogFooter>

            </DialogContent>
        </Dialog>
    );

}
