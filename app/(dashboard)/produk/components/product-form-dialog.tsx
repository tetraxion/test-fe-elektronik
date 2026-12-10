"use client";

import * as React from "react";

import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api } from "@/lib/api";
import { formatRupiah } from "@/lib/format";
import {
    fromApiError,
    isHttpUrl,
    validate,
    type Field,
    type FieldErrors,
    type FormValues,
} from "../lib/product-errors";
import type { Product, ProductInput } from "../types";
import { ProductThumbnail } from "./product-thumbnail";

function initialValues(product: Product | null): FormValues {
    return {
        name: product?.name ?? "",
        category: product?.category ?? "",
        price: product ? String(product.price) : "",
        thumbnail_url: product?.thumbnail_url ?? "",
    };
}

// One form for both adding (product is null) and editing. The parent mounts it fresh for each
// product, so its state always starts from that product's values.
export function ProductFormDialog({
    product,
    onClose,
    onSaved,
}: {
    product: Product | null;
    onClose: () => void;
    onSaved: (saved: Product, wasNew: boolean) => void;
}) {
    const isNew = product === null;
    const [values, setValues] = React.useState(() => initialValues(product));
    const [errors, setErrors] = React.useState<FieldErrors>({});
    const [formError, setFormError] = React.useState<string>();
    const [saving, setSaving] = React.useState(false);
    const formId = React.useId();

    function set(field: Field, value: string) {
        setValues((current) => ({ ...current, [field]: value }));
        // The message goes as soon as the user starts fixing that field.
        setErrors((current) => ({ ...current, [field]: undefined }));
    }

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (saving) return;

        const found = validate(values);
        setErrors(found);
        setFormError(undefined);
        const firstInvalid = (
            ["name", "category", "price", "thumbnail_url"] as const
        ).find((field) => found[field]);
        if (firstInvalid) {
            document.getElementById(`${formId}-${firstInvalid}`)?.focus();
            return;
        }

        const body: ProductInput = {
            name: values.name.trim(),
            category: values.category.trim(),
            price: Number(values.price.trim()),
            thumbnail_url: values.thumbnail_url.trim(),
        };
        setSaving(true);
        try {
            const saved = await api<Product>(
                isNew ? "/api/v1/products" : `/api/v1/products/${product.id}`,
                { method: isNew ? "POST" : "PUT", body: JSON.stringify(body) },
            );
            onSaved(saved, isNew);
        } catch (error) {
            const failure = fromApiError(error);
            setErrors(failure.fields);
            setFormError(failure.form);
            setSaving(false);
        }
    }

    const price = values.price.trim();
    const preview = values.thumbnail_url.trim();

    return (
        <Dialog
            open
            onOpenChange={(open) => {
                if (!open && !saving) onClose();
            }}
        >
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>
                        {isNew ? "Tambah produk" : "Edit produk"}
                    </DialogTitle>
                    <DialogDescription>
                        {isNew
                            ? "Produk baru langsung muncul di daftar dan ikut dihitung di dashboard."
                            : "Perubahan menggantikan data produk yang sekarang."}
                    </DialogDescription>
                </DialogHeader>

                <form
                    id={formId}
                    noValidate
                    onSubmit={handleSubmit}
                    className="flex flex-col gap-4"
                >
                    <FormField
                        id={`${formId}-name`}
                        label="Nama produk"
                        error={errors.name}
                    >
                        {(aria) => (
                            <Input
                                {...aria}
                                value={values.name}
                                onChange={(e) => set("name", e.target.value)}
                                autoComplete="off"
                                maxLength={150}
                                required
                            />
                        )}
                    </FormField>

                    <FormField
                        id={`${formId}-category`}
                        label="Kategori"
                        error={errors.category}
                    >
                        {(aria) => (
                            <Input
                                {...aria}
                                value={values.category}
                                onChange={(e) =>
                                    set("category", e.target.value)
                                }
                                autoComplete="off"
                                maxLength={60}
                                required
                            />
                        )}
                    </FormField>

                    <FormField
                        id={`${formId}-price`}
                        label="Harga (rupiah)"
                        error={errors.price}
                        hint={
                            /^\d{1,15}$/.test(price)
                                ? formatRupiah(Number(price))
                                : "Angka saja, tanpa titik atau koma."
                        }
                    >
                        {(aria) => (
                            <Input
                                {...aria}
                                value={values.price}
                                onChange={(e) =>
                                    set(
                                        "price",
                                        e.target.value.replace(/\D/g, ""),
                                    )
                                }
                                inputMode="numeric"
                                autoComplete="off"
                                maxLength={15}
                                required
                            />
                        )}
                    </FormField>

                    <FormField
                        id={`${formId}-thumbnail_url`}
                        label="Link gambar"
                        error={errors.thumbnail_url}
                        hint="Opsional. Kosongkan kalau belum ada gambar."
                    >
                        {(aria) => (
                            <div className="flex items-center gap-3">
                                <ProductThumbnail
                                    src={
                                        isHttpUrl(preview) ? preview : undefined
                                    }
                                    name={values.name.trim() || "produk"}
                                />
                                <Input
                                    {...aria}
                                    type="url"
                                    value={values.thumbnail_url}
                                    onChange={(e) =>
                                        set("thumbnail_url", e.target.value)
                                    }
                                    placeholder="https://"
                                    autoComplete="off"
                                    maxLength={500}
                                />
                            </div>
                        )}
                    </FormField>

                    {formError && (
                        <p role="alert" className="text-destructive text-sm">
                            {formError}
                        </p>
                    )}
                </form>

                <DialogFooter>
                    <Button
                        type="button"
                        variant="outline"
                        className="min-h-11 md:min-h-0"
                        disabled={saving}
                        onClick={onClose}
                    >
                        Batal
                    </Button>
                    <Button
                        type="submit"
                        form={formId}
                        className="min-h-11 md:min-h-0"
                        disabled={saving}
                    >
                        {saving
                            ? "Menyimpan…"
                            : isNew
                              ? "Simpan produk"
                              : "Simpan perubahan"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

// Label, control, then either the error or the hint. The error is tied to the control with
// aria-describedby so a screen reader reads it with the field.
function FormField({
    id,
    label,
    error,
    hint,
    children,
}: {
    id: string;
    label: string;
    error?: string;
    hint?: string;
    children: (aria: {
        id: string;
        "aria-invalid": boolean;
        "aria-describedby"?: string;
    }) => React.ReactNode;
}) {
    const noteId = `${id}-note`;
    const note = error ?? hint;

    return (
        <div className="flex flex-col gap-1.5">
            <Label htmlFor={id}>{label}</Label>
            {children({
                id,
                "aria-invalid": Boolean(error),
                "aria-describedby": note ? noteId : undefined,
            })}
            {note && (
                <p
                    id={noteId}
                    className={`text-xs ${error ? "text-destructive" : "text-muted-foreground"}`}
                >
                    {note}
                </p>
            )}
        </div>
    );
}
