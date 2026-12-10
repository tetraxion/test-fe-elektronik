"use client";

import {
    ComputerIcon,
    Moon02Icon,
    Sun03Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useTheme } from "next-themes";

import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuLabel,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const THEME_OPTIONS = [
    { value: "light", label: "Terang", icon: Sun03Icon },
    { value: "dark", label: "Gelap", icon: Moon02Icon },
    { value: "system", label: "Ikuti sistem", icon: ComputerIcon },
] as const;

export function ThemeSwitcher() {
    const { theme, setTheme } = useTheme();

    return (
        <DropdownMenu>
            <DropdownMenuTrigger
                render={
                    <Button
                        variant="ghost"
                        size="icon"
                        className="size-11 md:size-9"
                        aria-label="Ganti tema"
                    />
                }
            >
                {/* Icons swap via the .dark class so server and client markup match. */}
                <HugeiconsIcon
                    icon={Sun03Icon}
                    strokeWidth={2}
                    aria-hidden="true"
                    className="dark:hidden"
                />
                <HugeiconsIcon
                    icon={Moon02Icon}
                    strokeWidth={2}
                    aria-hidden="true"
                    className="hidden dark:block"
                />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-fit">
                <DropdownMenuGroup>
                    <DropdownMenuLabel>Tema</DropdownMenuLabel>
                    {/* theme is undefined until next-themes reads localStorage on the client. */}
                    <DropdownMenuRadioGroup
                        value={theme ?? "system"}
                        onValueChange={(value) => setTheme(value as string)}
                    >
                        {THEME_OPTIONS.map(({ value, label, icon }) => (
                            <DropdownMenuRadioItem
                                key={value}
                                value={value}
                                closeOnClick
                                className="cursor-pointer"
                            >
                                <HugeiconsIcon
                                    icon={icon}
                                    strokeWidth={2}
                                    aria-hidden="true"
                                />
                                {label}
                            </DropdownMenuRadioItem>
                        ))}
                    </DropdownMenuRadioGroup>
                </DropdownMenuGroup>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
