"use client";

import * as React from "react";

import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { api, ApiError } from "@/lib/api";
import type { Product } from "../types";

export function DeleteProductDialog({
    product,
    onClose,
    onDeleted,
}: {
    product: Product;
    onClose: () => void;
    onDeleted: (product: Product) => void;
}) {
    const [deleting, setDeleting] = React.useState(false);
    const [error, setError] = React.useState<string>();

    async function handleDelete() {
        if (deleting) return;
        setDeleting(true);
        setError(undefined);
        try {
            await api(`/api/v1/products/${product.id}`, { method: "DELETE" });
            onDeleted(product);
        } catch (cause) {
            // Already gone is the outcome the user wanted.
            if (cause instanceof ApiError && cause.code === "PRODUCT_NOT_FOUND") {
                onDeleted(product);
                return;
            }
            setError(
                cause instanceof ApiError && cause.code === "NETWORK_ERROR"
                    ? cause.message
                    : "Server tidak bisa menghapus produk sekarang. Coba lagi sebentar lagi.",
            );
            setDeleting(false);
        }
    }

    return (
        <AlertDialog
            open
            onOpenChange={(open) => {
                if (!open && !deleting) onClose();
            }}
        >
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Hapus {product.name}?</AlertDialogTitle>
                    <AlertDialogDescription>
                        Produk ini dihapus dari daftar dan dari hitungan
                        dashboard. Penghapusan tidak bisa dibatalkan.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                {error && (
                    <p role="alert" className="text-destructive text-sm">
                        {error}
                    </p>
                )}
                <AlertDialogFooter>
                    <AlertDialogCancel
                        className="min-h-11 md:min-h-0"
                        disabled={deleting}
                    >
                        Batal
                    </AlertDialogCancel>
                    <AlertDialogAction
                        variant="destructive"
                        className="min-h-11 md:min-h-0"
                        disabled={deleting}
                        onClick={handleDelete}
                    >
                        {deleting ? "Menghapus…" : "Hapus produk"}
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}
