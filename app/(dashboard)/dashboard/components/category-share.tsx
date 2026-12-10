"use client";

import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from "@/components/ui/tooltip";
import { formatNumber, formatRupiah } from "@/lib/format";
import type { Overview } from "../types";
import { ChartPanel, DataTable } from "./chart-panel";

type Category = Overview["categories"][number];
type Slice = Category & { color: string; share: number };

// Fixed categorical order; a sixth category never gets a generated hue, it joins "Lainnya".
const HUES = [
    "var(--chart-1)",
    "var(--chart-2)",
    "var(--chart-3)",
    "var(--chart-4)",
    "var(--chart-5)",
];
const OTHER_COLOR = "var(--muted-foreground)";

// The API sends categories largest first. Colors are handed out by name instead, so a category
// keeps its color when a price change reorders the list.
function toSlices(categories: Category[]): Slice[] {
    const total = categories.reduce((sum, c) => sum + c.total_value, 0);
    const shown = categories.slice(0, HUES.length);
    const rest = categories.slice(HUES.length);

    const byName = [...shown].sort((a, b) =>
        a.category.localeCompare(b.category, "id"),
    );
    const slices: Slice[] = shown.map((c) => ({
        ...c,
        color: HUES[byName.indexOf(c)],
        share: total > 0 ? c.total_value / total : 0,
    }));

    if (rest.length > 0) {
        const value = rest.reduce((sum, c) => sum + c.total_value, 0);
        slices.push({
            category: `Lainnya (${rest.length} kategori)`,
            products: rest.reduce((sum, c) => sum + c.products, 0),
            total_value: value,
            color: OTHER_COLOR,
            share: total > 0 ? value / total : 0,
        });
    }
    return slices;
}

function percent(share: number) {
    return `${(share * 100).toFixed(share > 0 && share < 0.1 ? 1 : 0)}%`;
}

export function CategoryShare({
    categories,
    className,
}: {
    categories: Category[];
    className?: string;
}) {
    const slices = toSlices(categories);

    return (
        <ChartPanel
            className={className}
            title="Nilai produk per kategori"
            description="Bagian tiap kategori dari total nilai produk"
            table={
                <DataTable
                    caption="Nilai produk per kategori"
                    columns={["Kategori", "Produk", "Nilai", "Bagian"]}
                    rows={slices.map((s) => [
                        s.category,
                        formatNumber(s.products),
                        formatRupiah(s.total_value),
                        percent(s.share),
                    ])}
                />
            }
            chart={
                <div className="flex flex-col gap-5">
                    {/* The 2px gap between segments keeps neighbours apart without relying on hue. */}
                    <div className="flex h-8 w-full gap-0.5">
                        {slices.map((s) => (
                            <Tooltip key={s.category}>
                                <TooltipTrigger
                                    render={
                                        <button
                                            type="button"
                                            aria-label={`${s.category}: ${formatRupiah(s.total_value)}, ${percent(s.share)}`}
                                            className="focus-visible:ring-ring h-full min-w-1.5 cursor-default rounded-sm outline-none first:rounded-s-md last:rounded-e-md focus-visible:ring-2 focus-visible:ring-offset-2"
                                            style={{
                                                flexGrow: s.total_value,
                                                flexBasis: 0,
                                                backgroundColor: s.color,
                                            }}
                                        />
                                    }
                                />
                                <TooltipContent>
                                    {s.category}: {formatRupiah(s.total_value)}{" "}
                                    ({percent(s.share)})
                                </TooltipContent>
                            </Tooltip>
                        ))}
                    </div>
                    <ul className="flex flex-col gap-2 text-sm">
                        {slices.map((s) => (
                            <li
                                key={s.category}
                                className="flex items-baseline gap-2"
                            >
                                <span
                                    aria-hidden="true"
                                    className="size-2.5 shrink-0 translate-y-px rounded-xs"
                                    style={{ backgroundColor: s.color }}
                                />
                                <span className="min-w-0 flex-1 truncate">
                                    {s.category}
                                    <span className="text-muted-foreground">
                                        {" "}
                                        · {formatNumber(s.products)} produk
                                    </span>
                                </span>
                                <span className="tabular-nums">
                                    {formatRupiah(s.total_value)}
                                </span>
                                <span className="text-muted-foreground w-12 text-end tabular-nums">
                                    {percent(s.share)}
                                </span>
                            </li>
                        ))}
                    </ul>
                </div>
            }
        />
    );
}
