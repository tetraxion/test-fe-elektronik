import { afterEach, describe, expect, it, vi } from "vitest";

import { api, API_URL, ApiError } from "./api";

function respond(status: number, body: unknown) {
    const text = typeof body === "string" ? body : JSON.stringify(body);
    return vi.fn<typeof fetch>(async () => new Response(text, { status }));
}

async function failure(call: Promise<unknown>): Promise<ApiError> {
    try {
        await call;
    } catch (error) {
        expect(error).toBeInstanceOf(ApiError);
        return error as ApiError;
    }
    throw new Error("the call did not fail");
}

afterEach(() => {
    vi.unstubAllGlobals();
});

describe("api", () => {
    it("returns what is inside the data envelope", async () => {
        vi.stubGlobal("fetch", respond(200, { data: { id: 1, name: "Iphone 13 Pro" } }));

        await expect(api("/api/v1/products/1")).resolves.toEqual({ id: 1, name: "Iphone 13 Pro" });
    });

    it("calls the API address followed by the path", async () => {
        const fetchMock = respond(200, { data: [] });
        vi.stubGlobal("fetch", fetchMock);

        await api("/api/v1/products?limit=100");

        expect(fetchMock.mock.calls[0][0]).toBe(`${API_URL}/api/v1/products?limit=100`);
    });

    it("accepts an empty list and false as data", async () => {
        vi.stubGlobal("fetch", respond(200, { data: [] }));
        await expect(api("/a")).resolves.toEqual([]);

        vi.stubGlobal("fetch", respond(200, { data: false }));
        await expect(api("/b")).resolves.toBe(false);
    });

    it("marks a JSON body as JSON", async () => {
        const fetchMock = respond(201, { data: { id: 4 } });
        vi.stubGlobal("fetch", fetchMock);

        await api("/api/v1/products", { method: "POST", body: JSON.stringify({ name: "TV" }) });

        expect(fetchMock.mock.calls[0][1]?.headers).toMatchObject({ "Content-Type": "application/json" });
    });

    // The browser must write the multipart header itself, boundary included.
    it("leaves the content type of a file upload to the browser", async () => {
        const fetchMock = respond(201, { data: { url: "http://localhost:8080/uploads/a.png" } });
        vi.stubGlobal("fetch", fetchMock);

        await api("/api/v1/uploads", { method: "POST", body: new FormData() });

        expect(fetchMock.mock.calls[0][1]?.headers).not.toHaveProperty("Content-Type");
    });

    it("keeps the headers the caller adds", async () => {
        const fetchMock = respond(200, { data: { id: 1 } });
        vi.stubGlobal("fetch", fetchMock);

        await api("/api/v1/auth/me", { headers: { Authorization: "Bearer token-uji" } });

        expect(fetchMock.mock.calls[0][1]?.headers).toMatchObject({ Authorization: "Bearer token-uji" });
    });

    it("turns the error envelope into an ApiError with its code and status", async () => {
        vi.stubGlobal("fetch", respond(404, { error: { code: "PRODUCT_NOT_FOUND", message: "product not found" } }));

        const error = await failure(api("/api/v1/products/99"));

        expect(error.code).toBe("PRODUCT_NOT_FOUND");
        expect(error.message).toBe("product not found");
        expect(error.status).toBe(404);
    });

    it("reports a response without the envelope as unexpected", async () => {
        vi.stubGlobal("fetch", respond(502, "<html>Bad Gateway</html>"));
        const notJson = await failure(api("/api/v1/products"));
        expect(notJson.code).toBe("UNEXPECTED_RESPONSE");
        expect(notJson.status).toBe(502);

        vi.stubGlobal("fetch", respond(200, { produk: [] }));
        const noData = await failure(api("/api/v1/products"));
        expect(noData.code).toBe("UNEXPECTED_RESPONSE");
    });

    it("reports a server that never answered as NETWORK_ERROR", async () => {
        vi.stubGlobal("fetch", vi.fn(async () => {
            throw new TypeError("fetch failed");
        }));

        const error = await failure(api("/api/v1/products"));

        expect(error.code).toBe("NETWORK_ERROR");
        expect(error.status).toBe(0);
        expect(error.message).toContain(API_URL);
    });

    // Leaving a page cancels its request; that must not show up as a connection problem.
    it("lets an aborted request through as an abort", async () => {
        const controller = new AbortController();
        controller.abort();
        const abort = new DOMException("aborted", "AbortError");
        vi.stubGlobal("fetch", vi.fn(async () => {
            throw abort;
        }));

        await expect(api("/api/v1/products", { signal: controller.signal })).rejects.toBe(abort);
    });
});
