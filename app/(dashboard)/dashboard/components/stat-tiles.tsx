import { Card, CardContent } from "@/components/ui/card";
import { formatNumber, formatRupiah } from "@/lib/format";
import type { Overview } from "../types";

export function StatTiles({ summary }: { summary: Overview["summary"] }) {
    const stats = [
        {
            label: "Jumlah produk",
            value: formatNumber(summary.total_products),
        },
        {
            label: "Jumlah kategori",
            value: formatNumber(summary.total_categories),
        },
        {
            label: "Total nilai produk",
            value: formatRupiah(summary.total_value),
        },
        {
            label: "Harga rata-rata",
            value: formatRupiah(summary.average_price),
        },
    ];

    return (
        <section
            aria-label="Angka ringkasan"
            className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
        >
            {stats.map((stat) => (
                <Card key={stat.label}>
                    <CardContent className="flex flex-col gap-1">
                        <p className="text-muted-foreground text-sm">
                            {stat.label}
                        </p>
                        <p className="text-2xl font-semibold tracking-tight tabular-nums">
                            {stat.value}
                        </p>
                    </CardContent>
                </Card>
            ))}
        </section>
    );
}
