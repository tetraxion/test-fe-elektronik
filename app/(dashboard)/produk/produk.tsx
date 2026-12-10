"use client";

import * as React from "react";
import {
    Add01Icon,
    AlertCircleIcon,
    RefreshIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useApi } from "@/hooks/use-api";
import { useLive } from "@/hooks/use-live";
import { formatNumber } from "@/lib/format";
import { DeleteProductDialog } from "./components/delete-product-dialog";
import { ProductFormDialog } from "./components/product-form-dialog";
import { ProductTable } from "./components/product-table";
import { ReportMenu } from "./components/report-menu";
import type { Product, ProductList } from "./types";

// The API returns at most 100 rows per request; the note under the table says so when there are more.
const PAGE_SIZE = 100;

// Which dialog is open. "new" is the add form; a product opens the edit form for it.
type FormTarget = "new" | Product | null;

export function Produk() {
    const { state, reload, refresh } = useApi<ProductList>(
        `/api/v1/products?limit=${PAGE_SIZE}`,
    );
    // The table follows changes made in any other tab or by another admin.
    useLive("products.changed", refresh);
    const [formTarget, setFormTarget] = React.useState<FormTarget>(null);
    const [deleteTarget, setDeleteTarget] = React.useState<Product | null>(
        null,
    );

    const total = state.status === "success" ? state.data.total : null;

    return (
        <>
            <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">
                        Produk
                    </h1>
                    <p className="text-muted-foreground text-sm">
                        {total === null
                            ? "Daftar produk yang dijual toko."
                            : `${formatNumber(total)} produk terdaftar.`}
                    </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                    <ReportMenu />
                    <Button
                        className="min-h-11 md:min-h-0"
                        onClick={() => setFormTarget("new")}
                    >
                        <HugeiconsIcon
                            icon={Add01Icon}
                            strokeWidth={2}
                            aria-hidden="true"
                        />
                        Tambah produk
                    </Button>
                </div>
            </div>

            {state.status === "loading" && <TableSkeleton />}

            {state.status === "error" && (
                <Card role="alert">
                    <CardContent className="flex flex-col items-start gap-3">
                        <p className="flex items-center gap-2 font-medium">
                            <HugeiconsIcon
                                icon={AlertCircleIcon}
                                strokeWidth={2}
                                aria-hidden="true"
                                className="text-destructive size-5"
                            />
                            Daftar produk gagal dimuat
                        </p>
                        <p className="text-muted-foreground text-sm">
                            {state.error.message}
                        </p>
                        <Button variant="outline" onClick={reload}>
                            <HugeiconsIcon
                                icon={RefreshIcon}
                                strokeWidth={2}
                                aria-hidden="true"
                            />
                            Coba lagi
                        </Button>
                    </CardContent>
                </Card>
            )}

            {state.status === "success" &&
                (state.data.products.length === 0 ? (
                    <Card>
                        <CardContent className="flex flex-col items-start gap-3">
                            <p className="font-medium">Belum ada produk</p>
                            <p className="text-muted-foreground text-sm">
                                Produk yang ditambahkan muncul di sini beserta
                                gambar, kategori, dan harganya.
                            </p>
                            <Button onClick={() => setFormTarget("new")}>
                                Tambah produk pertama
                            </Button>
                        </CardContent>
                    </Card>
                ) : (
                    <Card className="py-2">
                        <CardContent className="px-2">
                            <ProductTable
                                products={state.data.products}
                                onEdit={setFormTarget}
                                onDelete={setDeleteTarget}
                            />
                        </CardContent>
                        {state.data.total > state.data.products.length && (
                            <p className="text-muted-foreground px-6 pb-2 text-sm">
                                Menampilkan{" "}
                                {formatNumber(state.data.products.length)} dari{" "}
                                {formatNumber(state.data.total)} produk.
                            </p>
                        )}
                    </Card>
                ))}

            {formTarget !== null && (
                <ProductFormDialog
                    key={formTarget === "new" ? "new" : formTarget.id}
                    product={formTarget === "new" ? null : formTarget}
                    onClose={() => setFormTarget(null)}
                    onSaved={(saved, wasNew) => {
                        setFormTarget(null);
                        toast.success(
                            wasNew
                                ? `${saved.name} ditambahkan.`
                                : `${saved.name} diperbarui.`,
                        );
                        reload();
                    }}
                />
            )}

            {deleteTarget !== null && (
                <DeleteProductDialog
                    key={deleteTarget.id}
                    product={deleteTarget}
                    onClose={() => setDeleteTarget(null)}
                    onDeleted={(deleted) => {
                        setDeleteTarget(null);
                        toast.success(`${deleted.name} dihapus.`);
                        reload();
                    }}
                />
            )}
        </>
    );
}

function TableSkeleton() {
    return (
        <Card role="status" aria-label="Memuat daftar produk">
            <CardContent className="flex flex-col gap-4">
                {[0, 1, 2].map((i) => (
                    <div key={i} className="flex items-center gap-4">
                        <Skeleton className="h-12 w-16 rounded-md" />
                        <Skeleton className="h-4 flex-1" />
                        <Skeleton className="hidden h-4 w-24 sm:block" />
                        <Skeleton className="h-4 w-28" />
                    </div>
                ))}
            </CardContent>
        </Card>
    );
}
