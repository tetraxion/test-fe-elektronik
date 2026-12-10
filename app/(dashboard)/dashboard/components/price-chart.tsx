"use client";

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";

import {
    ChartContainer,
    ChartTooltip,
    ChartTooltipContent,
    type ChartConfig,
} from "@/components/ui/chart";
import { formatCompact, formatRupiah } from "@/lib/format";
import type { Overview } from "../types";
import { ChartPanel, DataTable } from "./chart-panel";

// One series, so one hue and no legend: the title names what the bars are.
const config = {
    price: { label: "Harga", color: "var(--chart-1)" },
} satisfies ChartConfig;

const ROW_HEIGHT = 44;
const NAME_WIDTH = 132;
const NAME_MAX = 18;

function shorten(name: string) {
    return name.length > NAME_MAX ? `${name.slice(0, NAME_MAX - 1)}…` : name;
}

export function PriceChart({
    products,
    className,
}: {
    products: Overview["top_products"];
    className?: string;
}) {
    return (
        <ChartPanel
            className={className}
            title="Harga per produk"
            description={
                products.length === 10
                    ? "Sepuluh produk termahal, dalam rupiah"
                    : "Diurutkan dari yang termahal, dalam rupiah"
            }
            table={
                <DataTable
                    caption="Harga per produk"
                    columns={["Produk", "Harga"]}
                    rows={products.map((p) => [p.name, formatRupiah(p.price)])}
                />
            }
            chart={
                <ChartContainer
                    config={config}
                    className="aspect-auto w-full"
                    style={{ height: products.length * ROW_HEIGHT + 32 }}
                >
                    <BarChart
                        data={products}
                        layout="vertical"
                        margin={{ top: 0, right: 12, left: 0, bottom: 0 }}
                        accessibilityLayer
                    >
                        <CartesianGrid horizontal={false} />
                        <XAxis
                            type="number"
                            dataKey="price"
                            tickLine={false}
                            axisLine={false}
                            tickMargin={8}
                            tickFormatter={formatCompact}
                        />
                        <YAxis
                            type="category"
                            dataKey="name"
                            tickLine={false}
                            axisLine={false}
                            width={NAME_WIDTH}
                            tickFormatter={shorten}
                        />
                        <ChartTooltip
                            cursor={{ fill: "var(--muted)", opacity: 0.6 }}
                            content={
                                <ChartTooltipContent
                                    formatter={(value) => (
                                        <span className="flex w-full justify-between gap-4">
                                            <span className="text-muted-foreground">
                                                Harga
                                            </span>
                                            <span className="font-medium tabular-nums">
                                                {formatRupiah(Number(value))}
                                            </span>
                                        </span>
                                    )}
                                />
                            }
                        />
                        <Bar
                            dataKey="price"
                            fill="var(--color-price)"
                            radius={[0, 4, 4, 0]}
                            maxBarSize={20}
                            // The bars carry the reading, so they appear at once instead of growing in.
                            isAnimationActive={false}
                        />
                    </BarChart>
                </ChartContainer>
            }
        />
    );
}
