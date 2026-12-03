
import { Breadcrumbs } from '@/components/breadcrumbs';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { type BreadcrumbItem as BreadcrumbItemType } from '@/types';
import { Button } from '@/components/ui/button';
import { CircleHelp, Moon, Sun } from 'lucide-react';
import { useAppearance } from '@/hooks/use-appearance';

export function AppSidebarHeader({
    breadcrumbs = [],
}: {
    breadcrumbs?: BreadcrumbItemType[];
}) {
    const { appearance, updateAppearance } = useAppearance();

    const toggleDarkMode = () => {
        updateAppearance(appearance === 'dark' ? 'light' : 'dark');
    };

    const openUserGuide = () => {
        window.dispatchEvent(new Event('open-user-guide'));
    };

    return (
        <header className="flex h-16 shrink-0 items-center justify-between gap-2 border-b border-border bg-background px-4 text-foreground transition-[color,background-color,border-color,width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12 sm:px-6 md:px-4">
            {/* Left side */}
            <div className="flex min-w-0 items-center gap-2">
                <SidebarTrigger className="-ml-1" />

                <div className="min-w-0 overflow-hidden">
                    <Breadcrumbs breadcrumbs={breadcrumbs} />
                </div>
            </div>

            {/* Right side */}
            <div className="flex shrink-0 items-center gap-2">
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={openUserGuide}
                    title="User Guide"
                    aria-label="Open User Guide"
                    className="rounded-full"
                >
                    <CircleHelp className="h-5 w-5" />
                </Button>

                <Button
                    variant="ghost"
                    size="icon"
                    onClick={toggleDarkMode}
                    title="Toggle dark mode"
                    aria-label="Toggle dark mode"
                    className="rounded-full"
                >
                    {appearance === 'dark' ? (
                        <Sun className="h-5 w-5" />
                    ) : (
                        <Moon className="h-5 w-5" />
                    )}
                </Button>
            </div>
        </header>
    );
}
