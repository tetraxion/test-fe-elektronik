"use client";

import * as React from "react";
import {
    Download04Icon,
    Pdf01Icon,
    Xls01Icon,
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
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { API_URL } from "@/lib/api";

const FORMATS = [
    { format: "pdf", label: "PDF", icon: Pdf01Icon },
    { format: "xlsx", label: "Excel", icon: Xls01Icon },
] as const;

type Format = (typeof FORMATS)[number]["format"];

// Today's date as YYYY-MM-DD in the visitor's own time zone, for the file name.
function today() {
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

// Fetches the report first, so a failure shows a message here and not a browser error page.
async function download(format: Format) {
    const response = await fetch(
        `${API_URL}/api/v1/reports/products?format=${format}`,
    );
    if (!response.ok) throw new Error(`report answered ${response.status}`);

    const url = URL.createObjectURL(await response.blob());
    const link = document.createElement("a");
    link.href = url;
    link.download = `laporan-produk-${today()}.${format}`;
    document.body.append(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
}

// "Unduh laporan" menu on the product page: the product report as PDF or Excel.
export function ReportMenu() {
    const [busy, setBusy] = React.useState<Format | null>(null);

    async function handle(format: Format, label: string) {
        if (busy) return;
        setBusy(format);
        try {
            await download(format);
            toast.success(`Laporan ${label} diunduh.`);
        } catch {
            toast.error(
                `Laporan ${label} gagal dibuat. Periksa server lalu coba lagi.`,
            );
        } finally {
            setBusy(null);
        }
    }

    return (
        <DropdownMenu>
            <DropdownMenuTrigger
                render={
                    <Button
                        variant="outline"
                        className="min-h-11 md:min-h-0"
                        disabled={busy !== null}
                    />
                }
            >
                <HugeiconsIcon
                    icon={Download04Icon}
                    strokeWidth={2}
                    aria-hidden="true"
                />
                {busy ? "Menyiapkan laporan…" : "Unduh laporan"}
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="min-w-44">
                <DropdownMenuGroup>
                    <DropdownMenuLabel>Laporan produk</DropdownMenuLabel>
                    {FORMATS.map(({ format, label, icon }) => (
                        <DropdownMenuItem
                            key={format}
                            className="cursor-pointer"
                            onClick={() => handle(format, label)}
                        >
                            <HugeiconsIcon
                                icon={icon}
                                strokeWidth={2}
                                aria-hidden="true"
                            />
                            {label}
                        </DropdownMenuItem>
                    ))}
                </DropdownMenuGroup>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
