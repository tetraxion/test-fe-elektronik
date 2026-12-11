import { describe, expect, it } from "vitest";

import { ApiError } from "@/lib/api";

import {
    fromApiError,
    IMAGE_MAX_BYTES,
    isHttpUrl,
    MESSAGES,
    UPLOAD_MESSAGES,
    uploadErrorMessage,
    validate,
    validateImage,
    type FormValues,
} from "./product-errors";

const valid: FormValues = {
    name: "Iphone 13 Pro",
    category: "Iphone",
    price: "12000000",
    thumbnail_url: "",
};

const withValue = (changes: Partial<FormValues>) => validate({ ...valid, ...changes });

describe("validate", () => {
    it("accepts the products of the exam", () => {
        expect(validate(valid)).toEqual({});
        expect(withValue({ name: "Samsung X flip", category: "Samsung", price: "20000000" })).toEqual({});
    });

    it("reports every wrong field at once", () => {
        const errors = validate({ name: "", category: "", price: "", thumbnail_url: "gambar.jpg" });

        expect(errors).toEqual({
            name: MESSAGES.name,
            category: MESSAGES.category,
            price: MESSAGES.price,
            thumbnail_url: MESSAGES.thumbnail_url,
        });
    });

    it("refuses a name or category of spaces only", () => {
        expect(withValue({ name: "   " })).toEqual({ name: MESSAGES.name });
        expect(withValue({ category: "\t " })).toEqual({ category: MESSAGES.category });
    });

    // The same limits as the API and the CHECK constraints of the products table.
    it("allows a name of 150 characters and a category of 60, not one more", () => {
        expect(withValue({ name: "a".repeat(150) })).toEqual({});
        expect(withValue({ name: "a".repeat(151) })).toEqual({ name: MESSAGES.name });
        expect(withValue({ category: "a".repeat(60) })).toEqual({});
        expect(withValue({ category: "a".repeat(61) })).toEqual({ category: MESSAGES.category });
    });

    it("measures the length after trimming", () => {
        expect(withValue({ name: `  ${"a".repeat(150)}  ` })).toEqual({});
    });

    it.each(["0", "1", "3200000", " 12000000 ", "999999999999999"])("accepts the price %j", (price) => {
        expect(withValue({ price })).toEqual({});
    });

    it.each(["", "-1", "12.5", "12,5", "1e6", "Rp 1000", "seribu", "1".repeat(16)])(
        "refuses the price %j",
        (price) => {
            expect(withValue({ price })).toEqual({ price: MESSAGES.price });
        },
    );

    it("lets the picture link stay empty", () => {
        expect(withValue({ thumbnail_url: "   " })).toEqual({});
    });

    it("accepts an http or https picture link", () => {
        expect(withValue({ thumbnail_url: "https://example.com/iphone.jpg" })).toEqual({});
        expect(withValue({ thumbnail_url: "http://localhost:8080/uploads/a.png" })).toEqual({});
    });
});

describe("isHttpUrl", () => {
    it.each([
        "javascript:alert(1)",
        "data:image/png;base64,AAAA",
        "ftp://example.com/a.png",
        "file:///etc/passwd",
        "gambar.jpg",
        "//example.com/a.png",
        "",
    ])("refuses %j", (value) => {
        expect(isHttpUrl(value)).toBe(false);
    });

    it("refuses a link longer than the limit", () => {
        const base = "https://example.com/";
        expect(isHttpUrl(base + "a".repeat(500 - base.length))).toBe(true);
        expect(isHttpUrl(base + "a".repeat(501 - base.length))).toBe(false);
    });
});

describe("fromApiError", () => {
    it.each([
        ["PRODUCT_INVALID_NAME", "name"],
        ["PRODUCT_INVALID_CATEGORY", "category"],
        ["PRODUCT_INVALID_PRICE", "price"],
        ["PRODUCT_INVALID_THUMBNAIL", "thumbnail_url"],
    ] as const)("puts %s under the %s field", (code, field) => {
        const result = fromApiError(new ApiError(code, "invalid", 400));

        expect(result).toEqual({ fields: { [field]: MESSAGES[field] } });
    });

    it("explains a product that was deleted in the meantime", () => {
        const result = fromApiError(new ApiError("PRODUCT_NOT_FOUND", "product not found", 404));

        expect(result.fields).toEqual({});
        expect(result.form).toContain("sudah tidak ada");
    });

    it("shows the connection message as it is", () => {
        const result = fromApiError(new ApiError("NETWORK_ERROR", "Tidak bisa terhubung ke server.", 0));

        expect(result.form).toBe("Tidak bisa terhubung ke server.");
    });

    // The API's English message and an unknown cause never reach the user as they are.
    it("gives one general message for anything else", () => {
        const general = fromApiError(new ApiError("INTERNAL_ERROR", "internal server error", 500)).form;

        expect(general).toContain("Coba lagi");
        expect(fromApiError(new Error("boom")).form).toBe(general);
        expect(fromApiError(undefined).form).toBe(general);
    });

    it("asks to check the form on a validation error", () => {
        expect(fromApiError(new ApiError("VALIDATION_ERROR", "invalid body", 400)).form).toContain("Periksa lagi");
    });
});

describe("validateImage", () => {
    const image = (type: string, size: number) => new File([new Uint8Array(size)], "foto", { type });

    it.each(["image/jpeg", "image/png", "image/webp"])("accepts %s", (type) => {
        expect(validateImage(image(type, 1024))).toBeUndefined();
    });

    it.each(["image/gif", "image/svg+xml", "application/pdf", "text/html", ""])("refuses the type %j", (type) => {
        expect(validateImage(image(type, 1024))).toBe(UPLOAD_MESSAGES.type);
    });

    it("accepts exactly 2 MB and refuses one byte more", () => {
        expect(validateImage(image("image/png", IMAGE_MAX_BYTES))).toBeUndefined();
        expect(validateImage(image("image/png", IMAGE_MAX_BYTES + 1))).toBe(UPLOAD_MESSAGES.size);
    });
});

describe("uploadErrorMessage", () => {
    it("translates the upload error codes of the API", () => {
        expect(uploadErrorMessage(new ApiError("UPLOAD_INVALID_TYPE", "invalid type", 400))).toBe(UPLOAD_MESSAGES.type);
        expect(uploadErrorMessage(new ApiError("UPLOAD_TOO_LARGE", "too large", 413))).toBe(UPLOAD_MESSAGES.size);
    });

    it("shows the connection message as it is", () => {
        expect(uploadErrorMessage(new ApiError("NETWORK_ERROR", "Tidak bisa terhubung.", 0))).toBe("Tidak bisa terhubung.");
    });

    it("gives the general message for anything else", () => {
        expect(uploadErrorMessage(new ApiError("INTERNAL_ERROR", "boom", 500))).toBe(UPLOAD_MESSAGES.other);
        expect(uploadErrorMessage(new Error("boom"))).toBe(UPLOAD_MESSAGES.other);
    });
});
