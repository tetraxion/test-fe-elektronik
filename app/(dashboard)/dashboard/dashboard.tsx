"use client";

import Link from "next/link";
import { AlertCircleIcon, RefreshIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useApi } from "@/hooks/use-api";
import { useLive } from "@/hooks/use-live";
import { CategoryShare } from "./components/category-share";
import { PriceChart } from "./components/price-chart";
import { StatTiles } from "./components/stat-tiles";
import type { Overview } from "./types";

export function Dashboard() {
    const { state, reload, refresh } = useApi<Overview>("/api/v1/dashboard");
    // The figures follow product changes made in any other tab or by another admin.
    useLive("products.changed", refresh);

    return (
        <>
            <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
            {state.status === "loading" && <DashboardSkeleton />}
            {state.status === "error" && (
                <LoadError message={state.error.message} onRetry={reload} />
            )}
            {state.status === "success" &&
                (state.data.summary.total_products === 0 ? (
                    <NoProducts />
                ) : (
                    <>
                        <StatTiles summary={state.data.summary} />
                        <div className="grid gap-4 lg:grid-cols-5">
                            <PriceChart
                                className="lg:col-span-3"
                                products={state.data.top_products}
                            />
                            <CategoryShare
                                className="lg:col-span-2"
                                categories={state.data.categories}
                            />
                        </div>
                    </>
                ))}
        </>
    );
}

function DashboardSkeleton() {
    return (
        <div role="status" aria-label="Memuat dashboard" className="contents">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[0, 1, 2, 3].map((i) => (
                    <Card key={i}>
                        <CardContent className="flex flex-col gap-2">
                            <Skeleton className="h-4 w-28" />
                            <Skeleton className="h-8 w-40" />
                        </CardContent>
                    </Card>
                ))}
            </div>
            <div className="grid gap-4 lg:grid-cols-5">
                {["lg:col-span-3", "lg:col-span-2"].map((span) => (
                    <Card key={span} className={span}>
                        <CardHeader>
                            <Skeleton className="h-5 w-44" />
                        </CardHeader>
                        <CardContent>
                            <Skeleton className="h-56 w-full" />
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    );
}

function LoadError({
    message,
    onRetry,
}: {
    message: string;
    onRetry: () => void;
}) {
    return (
        <Card role="alert">
            <CardContent className="flex flex-col items-start gap-3">
                <p className="flex items-center gap-2 font-medium">
                    <HugeiconsIcon
                        icon={AlertCircleIcon}
                        strokeWidth={2}
                        aria-hidden="true"
                        className="text-destructive size-5"
                    />
                    Data dashboard gagal dimuat
                </p>
                <p className="text-muted-foreground text-sm">{message}</p>
                <Button variant="outline" onClick={onRetry}>
                    <HugeiconsIcon
                        icon={RefreshIcon}
                        strokeWidth={2}
                        aria-hidden="true"
                    />
                    Coba lagi
                </Button>
            </CardContent>
        </Card>
    );
}

function NoProducts() {
    return (
        <Card>
            <CardContent className="flex flex-col items-start gap-3">
                <p className="font-medium">Belum ada produk</p>
                <p className="text-muted-foreground text-sm">
                    Angka dan grafik muncul setelah ada produk yang
                    ditambahkan.
                </p>
                <Button render={<Link href="/produk" />}>
                    Buka halaman Produk
                </Button>
            </CardContent>
        </Card>
    );
}
