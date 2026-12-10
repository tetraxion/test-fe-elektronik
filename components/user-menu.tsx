"use client";

import Link from "next/link";
import {
    ArrowDown01Icon,
    Login03Icon,
    Logout03Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { useSession } from "@/hooks/use-session";
import { clearToken } from "@/lib/session";

// Header account area: a sign-in link for visitors, the admin's name with a sign-out menu otherwise.
export function UserMenu() {
    const session = useSession();

    if (session.status === "loading") {
        return <Skeleton className="h-9 w-24 rounded-full" />;
    }

    if (session.status === "guest") {
        return (
            <Button
                variant="outline"
                className="h-11 md:h-9"
                render={<Link href="/login" />}
                nativeButton={false}
            >
                <HugeiconsIcon
                    icon={Login03Icon}
                    strokeWidth={2}
                    aria-hidden="true"
                />
                Masuk
            </Button>
        );
    }

    const { admin } = session;

    function signOut() {
        clearToken();
        toast.success("Anda sudah keluar.");
    }

    return (
        <DropdownMenu>
            <DropdownMenuTrigger
                render={
                    <Button
                        variant="ghost"
                        className="h-11 max-w-44 md:h-9"
                        aria-label={`Menu akun ${admin.name}`}
                    />
                }
            >
                <span className="truncate">{admin.name}</span>
                <HugeiconsIcon
                    icon={ArrowDown01Icon}
                    strokeWidth={2}
                    aria-hidden="true"
                />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="min-w-48">
                <DropdownMenuGroup>
                    <DropdownMenuLabel className="grid gap-0.5 font-normal">
                        <span className="text-foreground truncate font-medium">
                            {admin.name}
                        </span>
                        <span className="text-muted-foreground truncate text-xs">
                            @{admin.username}
                        </span>
                    </DropdownMenuLabel>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="cursor-pointer" onClick={signOut}>
                    <HugeiconsIcon
                        icon={Logout03Icon}
                        strokeWidth={2}
                        aria-hidden="true"
                    />
                    Keluar
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
