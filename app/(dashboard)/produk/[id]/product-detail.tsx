"use client";

import * as React from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
    AlertCircleIcon,
    ArrowLeft01Icon,
    Delete02Icon,
    PencilEdit02Icon,
    RefreshIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useApi } from "@/hooks/use-api";
import { ApiError } from "@/lib/api";
import { formatDateTime, formatRupiah } from "@/lib/format";
import { DeleteProductDialog } from "../components/delete-product-dialog";
import { ProductFormDialog } from "../components/product-form-dialog";
import { ProductThumbnail } from "../components/product-thumbnail";
import type { Product } from "../types";

// One product in full: picture, name, category, price, and when it was added and last changed.
export function ProductDetail() {
    const { id } = useParams<{ id: string }>();
    // Anything but a positive whole number can never match a product.
    const valid = /^[1-9]\d{0,17}$/.test(id);

    return (
        <>
            <Link
                href="/produk"
                className="text-muted-foreground hover:text-foreground focus-visible:ring-ring/50 flex min-h-11 items-center gap-1.5 self-start rounded-md text-sm outline-none focus-visible:ring-[3px] md:min-h-0"
            >
                <HugeiconsIcon
                    icon={ArrowLeft01Icon}
                    strokeWidth={2}
                    aria-hidden="true"
                    className="size-4"
                />
                Kembali ke daftar produk
            </Link>
            {valid ? <LoadedDetail id={id} /> : <NotFound />}
        </>
    );
}

function LoadedDetail({ id }: { id: string }) {
    const router = useRouter();
    const { state, reload } = useApi<Product>(`/api/v1/products/${id}`);
    const [editing, setEditing] = React.useState(false);
    const [deleting, setDeleting] = React.useState(false);

    if (state.status === "loading") return <DetailSkeleton />;

    if (state.status === "error") {
        if (
            state.error instanceof ApiError &&
            state.error.code === "PRODUCT_NOT_FOUND"
        ) {
            return <NotFound />;
        }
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
                        Detail produk gagal dimuat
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
        );
    }

    const product = state.data;

    return (
        <>
            <Card>
                <CardContent className="grid gap-6 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:gap-8">
                    <ProductThumbnail
                        src={product.thumbnail_url}
                        name={product.name}
                        className="aspect-[4/3] h-auto w-full"
                    />

                    <div className="flex min-w-0 flex-col gap-5">
                        <div className="flex flex-col gap-1">
                            <p className="text-muted-foreground text-sm">
                                {product.category}
                            </p>
                            <h1 className="text-2xl font-semibold tracking-tight break-words">
                                {product.name}
                            </h1>
                            <p className="text-2xl font-semibold tabular-nums">
                                {formatRupiah(product.price)}
                            </p>
                        </div>

                        <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-6 gap-y-2 border-t pt-4 text-sm">
                            <dt className="text-muted-foreground">
                                ID produk
                            </dt>
                            <dd className="tabular-nums">{product.id}</dd>
                            <dt className="text-muted-foreground">
                                Ditambahkan
                            </dt>
                            <dd>{formatDateTime(product.created_at)}</dd>
                            <dt className="text-muted-foreground">
                                Terakhir diubah
                            </dt>
                            <dd>{formatDateTime(product.updated_at)}</dd>
                            <dt className="text-muted-foreground">
                                Link gambar
                            </dt>
                            <dd className="break-all">
                                {product.thumbnail_url ? (
                                    <a
                                        href={product.thumbnail_url}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="focus-visible:ring-ring/50 rounded-sm underline underline-offset-4 outline-none focus-visible:ring-[3px]"
                                    >
                                        {product.thumbnail_url}
                                    </a>
                                ) : (
                                    "Belum ada gambar"
                                )}
                            </dd>
                        </dl>

                        <div className="flex flex-wrap gap-2">
                            <Button
                                className="min-h-11 md:min-h-0"
                                onClick={() => setEditing(true)}
                            >
                                <HugeiconsIcon
                                    icon={PencilEdit02Icon}
                                    strokeWidth={2}
                                    aria-hidden="true"
                                />
                                Edit produk
                            </Button>
                            <Button
                                variant="outline"
                                className="text-destructive hover:text-destructive min-h-11 md:min-h-0"
                                onClick={() => setDeleting(true)}
                            >
                                <HugeiconsIcon
                                    icon={Delete02Icon}
                                    strokeWidth={2}
                                    aria-hidden="true"
                                />
                                Hapus produk
                            </Button>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {editing && (
                <ProductFormDialog
                    product={product}
                    onClose={() => setEditing(false)}
                    onSaved={(saved) => {
                        setEditing(false);
                        toast.success(`${saved.name} diperbarui.`);
                        reload();
                    }}
                />
            )}

            {deleting && (
                <DeleteProductDialog
                    product={product}
                    onClose={() => setDeleting(false)}
                    onDeleted={(deleted) => {
                        setDeleting(false);
                        toast.success(`${deleted.name} dihapus.`);
                        router.replace("/produk");
                    }}
                />
            )}
        </>
    );
}

function NotFound() {
    return (
        <Card>
            <CardContent className="flex flex-col items-start gap-3">
                <h1 className="font-medium">Produk tidak ditemukan</h1>
                <p className="text-muted-foreground text-sm">
                    Produk ini mungkin sudah dihapus, atau alamatnya salah
                    ketik.
                </p>
                <Button
                    variant="outline"
                    render={<Link href="/produk" />}
                    nativeButton={false}
                >
                    Lihat daftar produk
                </Button>
            </CardContent>
        </Card>
    );
}

function DetailSkeleton() {
    return (
        <Card aria-busy="true" aria-label="Memuat detail produk">
            <CardContent className="grid gap-6 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:gap-8">
                <Skeleton className="aspect-[4/3] w-full rounded-md" />
                <div className="flex flex-col gap-3">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-8 w-3/4" />
                    <Skeleton className="h-8 w-40" />
                    <Skeleton className="mt-4 h-24 w-full" />
                </div>
            </CardContent>
        </Card>
    );
}
