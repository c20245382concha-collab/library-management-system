
import {
    SidebarGroup,
    SidebarGroupLabel,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';

import { type NavItem } from '@/types';
import { Link, usePage } from '@inertiajs/react';

type NavGroup = {
    title: string;
    items: NavItem[];
};

export function NavMain({ groups = [] }: { groups: NavGroup[] }) {
    const page = usePage();

    return (
        <>
            {groups.map((group) => (
                <SidebarGroup
                    key={group.title}
                    className="px-0 py-2"
                >
                    <SidebarGroupLabel
                        className="
                            mb-2 px-3
                            text-[10px] font-bold
                            tracking-[0.15em]
                            text-sidebar-foreground/60
                            group-data-[collapsible=icon]:hidden
                        "
                    >
                        {group.title}
                    </SidebarGroupLabel>

                    <SidebarMenu className="gap-1.5">
                        {group.items.map((item) => {
                            const isActive =
                                page.url === item.url ||
                                page.url.startsWith(`${item.url}/`);

                            return (
                                <SidebarMenuItem key={item.title}>
                                    <SidebarMenuButton
                                        asChild
                                        isActive={isActive}
                                        tooltip={item.title}
                                        className="
                                            relative h-11 rounded-xl px-3
                                            text-[13px] font-medium
                                            text-sidebar-foreground
                                            transition-all duration-200

                                            hover:bg-sidebar-accent
                                            hover:text-sidebar-accent-foreground

                                            data-[active=true]:bg-sidebar-accent
                                            data-[active=true]:font-semibold
                                            data-[active=true]:text-sidebar-accent-foreground
                                            data-[active=true]:shadow-sm

                                            data-[active=true]:before:absolute
                                            data-[active=true]:before:left-0
                                            data-[active=true]:before:top-2
                                            data-[active=true]:before:bottom-2
                                            data-[active=true]:before:w-[3px]
                                            data-[active=true]:before:rounded-r-full
                                            data-[active=true]:before:bg-sidebar-primary

                                            [&>svg]:size-[19px]
                                            [&>svg]:text-sidebar-foreground/70
                                            data-[active=true]:[&>svg]:text-sidebar-primary

                                            group-data-[collapsible=icon]:justify-center
                                            group-data-[collapsible=icon]:px-0
                                        "
                                    >
                                        <Link href={item.url} prefetch>
                                            {item.icon && (
                                                <item.icon
                                                    strokeWidth={1.8}
                                                    className="size-[19px] shrink-0"
                                                />
                                            )}

                                            <span className="truncate">
                                                {item.title}
                                            </span>
                                        </Link>
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                            );
                        })}
                    </SidebarMenu>
                </SidebarGroup>
            ))}
        </>
    );
}
