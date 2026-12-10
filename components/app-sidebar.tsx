"use client";

import * as React from "react";
import {
    Activity01Icon,
    DashboardSquare01Icon,
    PackageIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import { NavMain, type NavGroup } from "@/components/nav-main";
import { SidebarBrand } from "@/components/sidebar-brand";
import {
    Sidebar,
    SidebarContent,
    SidebarHeader,
    SidebarRail,
} from "@/components/ui/sidebar";

// Dashboard and Produk are the two menus the assignment asks for; Pemantauan shows server health.
const NAVIGATION: NavGroup[] = [
    {
        items: [
            {
                title: "Dashboard",
                url: "/dashboard",
                icon: (
                    <HugeiconsIcon
                        icon={DashboardSquare01Icon}
                        strokeWidth={2}
                        aria-hidden="true"
                    />
                ),
            },
            {
                title: "Produk",
                url: "/produk",
                icon: (
                    <HugeiconsIcon
                        icon={PackageIcon}
                        strokeWidth={2}
                        aria-hidden="true"
                    />
                ),
            },
            {
                title: "Pemantauan",
                url: "/pemantauan",
                icon: (
                    <HugeiconsIcon
                        icon={Activity01Icon}
                        strokeWidth={2}
                        aria-hidden="true"
                    />
                ),
            },
        ],
    },
];

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
    return (
        <Sidebar collapsible="icon" {...props}>
            <SidebarHeader>
                <SidebarBrand href="/dashboard" />
            </SidebarHeader>
            <SidebarContent>
                <NavMain groups={NAVIGATION} />
            </SidebarContent>
            <SidebarRail />
        </Sidebar>
    );
}
