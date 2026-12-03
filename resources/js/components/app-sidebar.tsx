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

    type NavGroup = {
        title: string;
        items: NavItem[];
    };

    const navGroups: NavGroup[] = [
        {
            title: 'OVERVIEW',
            items: [
                {
                    title: 'Dashboard',
                    url: '/dashboard',
                    icon: LayoutGrid,
                },
            ],
        },
        {
            title: isAdmin ? 'LIBRARY MANAGEMENT' : 'LIBRARY',
            items: [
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
                    ]
                    : []),
            ],
        },
        ...(isAdmin
            ? [
                {
                    title: 'USER MANAGEMENT',
                    items: [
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
                    ],
                },
            ]
            : [
                {
                    title: 'MY ACTIVITIES',
                    items: [
                        {
                            title: 'My Requests',
                            url: '/my-borrowing-requests',
                            icon: BookMarked,
                        },
                    ],
                },
            ]),
        {
            title: 'COMMUNITY',
            items: [
                ...(isAdmin
                    ? [
                        {
                            title: 'Book Reviews',
                            url: '/reviews',
                            icon: MessageSquare,
                        },
                    ]
                    : [
                        {
                            title: 'Write a Book Review',
                            url: '/reviews/create',
                            icon: MessageSquare,
                        },
                    ]),
                {
                    title: 'System Reviews',
                    url: '/system-reviews',
                    icon: MessageSquare,
                },
            ],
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
            className="border-r border-sidebar-border bg-sidebar text-sidebar-foreground shadow-sm"
        >
            {/* BRAND HEADER */}
            <SidebarHeader
                className="border-b border-sidebar-border bg-sidebar px-4 py-5 group-data-[collapsible=icon]:px-2"
            >
                <AppLogo />
            </SidebarHeader>

            {/* NAVIGATION */}
            <SidebarContent
                ref={sidebarContentRef}
                className="flex-1 overflow-y-auto bg-sidebar px-3 py-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
                {!isAdmin && (
                    <Link
                        href="/cart"
                        className="
                            group relative mb-5 flex items-center gap-3
                            rounded-xl border border-sidebar-border
                            bg-card px-3 py-3
                            text-sm font-semibold text-card-foreground
                            shadow-sm transition-all duration-200
                            hover:-translate-y-0.5
                            hover:border-sidebar-primary/40
                            hover:bg-sidebar-accent
                            hover:text-sidebar-accent-foreground
                            hover:shadow-md
                            focus-visible:outline-none
                            focus-visible:ring-2
                            focus-visible:ring-sidebar-ring
                            group-data-[collapsible=icon]:justify-center
                            group-data-[collapsible=icon]:px-0
                        "
                    >
                        <span
                            className="
                                relative flex size-10 shrink-0
                                items-center justify-center
                                rounded-xl bg-sidebar-primary
                                text-sidebar-primary-foreground shadow-sm
                                transition-transform duration-200
                                group-hover:scale-105
                            "
                        >
                            <ShoppingCart className="size-5" />

                            {cart.totalItems > 0 && (
                                <span
                                    className="
                                        absolute -right-2 -top-2
                                        flex size-5 items-center
                                        justify-center rounded-full
                                        border-2 border-sidebar
                                        bg-sidebar-primary
                                        text-[10px] font-bold text-sidebar-primary-foreground
                                    "
                                >
                                    {cart.totalItems > 99
                                        ? '99+'
                                        : cart.totalItems}
                                </span>
                            )}
                        </span>

                        <span className="flex-1 group-data-[collapsible=icon]:hidden">
                            My Cart
                        </span>
                    </Link>
                )}

                <NavMain groups={navGroups} />
            </SidebarContent>

            {/* FOOTER */}
            <SidebarFooter
                className="border-t border-sidebar-border bg-sidebar px-3 py-3"
            >
                <NavFooter items={[]} className="mt-auto" />
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
