import AppHeader from "@/components/app-header";
import { AppSidebar } from "@/components/app-sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";

// Shell for every admin page: sidebar, header, then the page content.
export default function DashboardLayout({ children }: LayoutProps<"/">) {
    return (
        <SidebarProvider>
            <AppSidebar />
            <SidebarInset>
                <AppHeader />
                <main className="flex flex-1 flex-col gap-6 p-4 pt-2 md:p-6 md:pt-2">
                    {children}
                </main>
            </SidebarInset>
        </SidebarProvider>
    );
}
