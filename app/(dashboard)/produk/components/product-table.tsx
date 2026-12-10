"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Delete02Icon, PencilEdit02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import { Button } from "@/components/ui/button";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { formatRupiah } from "@/lib/format";
import type { Product } from "../types";
import { ProductThumbnail } from "./product-thumbnail";

export function ProductTable({
    products,
    onEdit,
    onDelete,
}: {
    products: Product[];
    onEdit: (product: Product) => void;
    onDelete: (product: Product) => void;
}) {
    const router = useRouter();

    return (
        <Table>
            <TableHeader>
                <TableRow>
                    <TableHead className="w-12">#</TableHead>
                    <TableHead className="w-24">Thumbnail</TableHead>
                    <TableHead>Produk</TableHead>
                    <TableHead>Kategori</TableHead>
                    <TableHead className="text-end">Harga</TableHead>
                    <TableHead className="text-end">Aksi</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {products.map((product, index) => (
                    // The whole row opens the detail page. The name stays a real link, so the
                    // keyboard and screen readers reach the same page without the row click.
                    <TableRow
                        key={product.id}
                        className="cursor-pointer"
                        onClick={() => router.push(`/produk/${product.id}`)}
                    >
                        <TableCell className="text-muted-foreground tabular-nums">
                            {index + 1}
                        </TableCell>
                        <TableCell>
                            <ProductThumbnail
                                src={product.thumbnail_url}
                                name={product.name}
                            />
                        </TableCell>
                        <TableCell className="min-w-40 font-medium whitespace-normal">
                            <Link
                                href={`/produk/${product.id}`}
                                className="focus-visible:ring-ring/50 rounded-sm outline-none focus-visible:ring-[3px]"
                                onClick={(e) => e.stopPropagation()}
                            >
                                {product.name}
                            </Link>
                        </TableCell>
                        <TableCell>{product.category}</TableCell>
                        <TableCell className="text-end tabular-nums">
                            {formatRupiah(product.price)}
                        </TableCell>
                        <TableCell>
                            {/* Edit and Hapus act on the row; they must not also open it. */}
                            <div
                                className="flex justify-end gap-1"
                                onClick={(e) => e.stopPropagation()}
                            >
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className="min-h-11 md:min-h-0"
                                    aria-label={`Edit ${product.name}`}
                                    onClick={() => onEdit(product)}
                                >
                                    <HugeiconsIcon
                                        icon={PencilEdit02Icon}
                                        strokeWidth={2}
                                        aria-hidden="true"
                                    />
                                    Edit
                                </Button>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className="text-destructive hover:text-destructive min-h-11 md:min-h-0"
                                    aria-label={`Hapus ${product.name}`}
                                    onClick={() => onDelete(product)}
                                >
                                    <HugeiconsIcon
                                        icon={Delete02Icon}
                                        strokeWidth={2}
                                        aria-hidden="true"
                                    />
                                    Hapus
                                </Button>
                            </div>
                        </TableCell>
                    </TableRow>
                ))}
            </TableBody>
        </Table>
    );
}
