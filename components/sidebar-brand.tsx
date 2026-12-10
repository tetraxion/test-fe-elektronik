import Link from "next/link";

import {
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from "@/components/ui/sidebar";

// Store name at the top of the sidebar. The "TE" tile stands in for a logo: the store has none yet.
export function SidebarBrand({ href }: { href: string }) {
    return (
        <SidebarMenu>
            <SidebarMenuItem>
                <SidebarMenuButton
                    size="lg"
                    tooltip="Toko Elektronik"
                    render={<Link href={href} />}
                >
                    <span
                        aria-hidden="true"
                        className="bg-sidebar-primary text-sidebar-primary-foreground flex aspect-square size-8 items-center justify-center rounded-lg text-sm font-bold"
                    >
                        TE
                    </span>
                    <span className="grid flex-1 text-start leading-tight">
                        <span className="truncate text-base font-bold">
                            Toko Elektronik
                        </span>
                        <span className="text-sidebar-foreground/75 truncate text-[13px]">
                            Admin Penjualan
                        </span>
                    </span>
                </SidebarMenuButton>
            </SidebarMenuItem>
        </SidebarMenu>
    );
}
