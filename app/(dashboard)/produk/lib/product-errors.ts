import { ApiError } from "@/lib/api";

export type Field = "name" | "category" | "price" | "thumbnail_url";
export type FieldErrors = Partial<Record<Field, string>>;

// Same limits as the API and the products table.
const NAME_MAX = 150;
const CATEGORY_MAX = 60;
const THUMBNAIL_MAX = 500;

export const MESSAGES = {
    name: `Isi nama produk, paling banyak ${NAME_MAX} karakter.`,
    category: `Isi kategori, paling banyak ${CATEGORY_MAX} karakter.`,
    price: "Isi harga dengan angka, nol atau lebih.",
    thumbnail_url: `Link gambar harus diawali http:// atau https://, paling banyak ${THUMBNAIL_MAX} karakter.`,
} satisfies Record<Field, string>;

// The API reports one field at a time through its error code.
const FIELD_BY_CODE: Record<string, Field> = {
    PRODUCT_INVALID_NAME: "name",
    PRODUCT_INVALID_CATEGORY: "category",
    PRODUCT_INVALID_PRICE: "price",
    PRODUCT_INVALID_THUMBNAIL: "thumbnail_url",
};

export type FormValues = Record<Field, string>;

// Checks the form before it is sent, so the user sees every problem at once.
export function validate(values: FormValues): FieldErrors {
    const errors: FieldErrors = {};
    const name = values.name.trim();
    if (name === "" || name.length > NAME_MAX) errors.name = MESSAGES.name;

    const category = values.category.trim();
    if (category === "" || category.length > CATEGORY_MAX)
        errors.category = MESSAGES.category;

    if (!/^\d{1,15}$/.test(values.price.trim())) errors.price = MESSAGES.price;

    const thumbnail = values.thumbnail_url.trim();
    if (thumbnail !== "" && !isHttpUrl(thumbnail, THUMBNAIL_MAX))
        errors.thumbnail_url = MESSAGES.thumbnail_url;

    return errors;
}

export function isHttpUrl(value: string, max = THUMBNAIL_MAX) {
    if (value.length > max) return false;
    try {
        const url = new URL(value);
        return url.protocol === "http:" || url.protocol === "https:";
    } catch {
        return false;
    }
}

// Turns an API failure into either a field error or one message for the whole form.
export function fromApiError(error: unknown): {
    fields: FieldErrors;
    form?: string;
} {
    if (error instanceof ApiError) {
        const field = FIELD_BY_CODE[error.code];
        if (field) return { fields: { [field]: MESSAGES[field] } };
        if (error.code === "PRODUCT_NOT_FOUND")
            return {
                fields: {},
                form: "Produk ini sudah tidak ada. Tutup form lalu muat ulang daftar.",
            };
        if (error.code === "VALIDATION_ERROR")
            return {
                fields: {},
                form: "Data belum lengkap atau tidak sesuai. Periksa lagi isian form.",
            };
        if (error.code === "NETWORK_ERROR")
            return { fields: {}, form: error.message };
    }
    return {
        fields: {},
        form: "Server tidak bisa menyimpan data sekarang. Coba lagi sebentar lagi.",
    };
}
