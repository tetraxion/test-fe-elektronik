import { AppBreadcrumb } from "@/components/app-breadcrumb";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { UserMenu } from "@/components/user-menu";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";

// Admin header: sidebar toggle and breadcrumb on the left, theme and account on the right.
export default function AppHeader() {
    return (
        <header className="flex h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
            <div className="flex min-w-0 items-center gap-2 px-4">
                <SidebarTrigger className="-ms-1 size-11 md:size-7" />
                <Separator
                    orientation="vertical"
                    className="me-2 data-vertical:h-4 data-vertical:self-auto"
                />
                <AppBreadcrumb />
            </div>
            <div className="ms-auto flex items-center gap-2 px-4">
                <ThemeSwitcher />
                <UserMenu />
            </div>
        </header>
    );
}
