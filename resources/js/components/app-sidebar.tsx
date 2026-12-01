
import { useLayoutEffect, useRef } from 'react';
import { Link, usePage } from '@inertiajs/react';
import {
    BookOpen,
    BookMarked,
    BookPlus,
    FolderOpen,
    LayoutGrid,
    MessageSquare,
    ShoppingCart,
    Tags,
    Users,
    UserRound,
} from 'lucide-react';

import AppLogo from '@/components/app-logo';
import { NavFooter } from '@/components/nav-footer';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
} from '@/components/ui/sidebar';
import { type NavItem, type SharedData } from '@/types';

type SidebarPageProps = SharedData & {
    cart: {
        totalItems: number;
    };
};

export function AppSidebar() {
    const { auth, cart } = usePage<SidebarPageProps>().props;

    const sidebarContentRef = useRef<HTMLDivElement>(null);

    const roleName = (
        auth.user.role as { role_name?: string } | undefined
    )?.role_name;

    const isAdmin = roleName === 'Admin/Librarian';

    const mainNavItems: NavItem[] = [
        {
            title: 'Dashboard',
            url: '/dashboard',
            icon: LayoutGrid,
        },
        {
            title: 'Books',
            url: '/books',
            icon: BookOpen,
        },
        ...(isAdmin
            ? [
                {
                    title: 'Authors',
                    url: '/authors',
                    icon: UserRound,
                },
                {
                    title: 'Publishers',
                    url: '/publishers',
                    icon: FolderOpen,
                },
                {
                    title: 'Genres',
                    url: '/genres',
                    icon: Tags,
                },
                {
                    title: 'Users',
                    url: '/users',
                    icon: Users,
                },
                {
                    title: 'Borrowing Requests',
                    url: '/borrowing-requests',
                    icon: BookPlus,
                },
                {
                    title: 'Reviews',
                    url: '/reviews',
                    icon: MessageSquare,
                },
            ]
            : [
                {
                    title: 'My Requests',
                    url: '/my-borrowing-requests',
                    icon: BookMarked,
                },
                {
                    title: 'Write a Review',
                    url: '/reviews/create',
                    icon: MessageSquare,
                },
            ]),
        {
            title: 'System Reviews',
            url: '/system-reviews',
            icon: MessageSquare,
        },
    ];

    useLayoutEffect(() => {
        const element = sidebarContentRef.current;

        if (!element) return;

        const storageKey = 'abcl-sidebar-scroll';
        const savedPosition = sessionStorage.getItem(storageKey);

        if (savedPosition !== null) {
            element.scrollTop = Number(savedPosition);
        }

        const savePosition = () => {
            sessionStorage.setItem(
                storageKey,
                String(element.scrollTop),
            );
        };

        element.addEventListener('scroll', savePosition);

        return () => {
            savePosition();
            element.removeEventListener('scroll', savePosition);
        };
    }, []);

    return (
        <Sidebar
            collapsible="icon"
            variant="inset"
            className="border-r border-sidebar-border bg-sidebar text-sidebar-foreground"
        >
            <SidebarHeader>
                <AppLogo />
            </SidebarHeader>

            <SidebarContent
                ref={sidebarContentRef}
                className="overflow-y-auto px-2 py-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
                {!isAdmin && (
                    <Link
                        href="/cart"
                        className="group mb-3 flex items-center gap-3 rounded-xl border border-sidebar-border bg-sidebar-accent/50 px-3 py-3 text-sm font-semibold text-sidebar-foreground transition hover:bg-sidebar-accent"
                    >
                        <span className="relative flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#541F32] text-white">
                            <ShoppingCart className="size-5" />

                            {cart.totalItems > 0 && (
                                <span className="absolute -right-2 -top-2 flex size-5 items-center justify-center rounded-full border-2 border-sidebar bg-[#A3264B] text-[10px] font-bold text-white">
                                    {cart.totalItems > 99
                                        ? '99+'
                                        : cart.totalItems}
                                </span>
                            )}
                        </span>

                        <span className="flex-1">My Cart</span>
                    </Link>
                )}

                <NavMain items={mainNavItems} />
            </SidebarContent>

            <SidebarFooter>
                <NavFooter items={[]} className="mt-auto" />
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
