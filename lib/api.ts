// Thin client for the Go API. Every response is an envelope: { data } on success, { error } otherwise.

export const API_URL = (
    process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080"
).replace(/\/+$/, "");

export class ApiError extends Error {
    constructor(
        // Stable code from the API such as PRODUCT_NOT_FOUND, or NETWORK_ERROR when it never answered.
        readonly code: string,
        message: string,
        readonly status: number,
    ) {
        super(message);
        this.name = "ApiError";
    }
}

type Envelope<T> = {
    data?: T;
    error?: { code: string; message: string };
};

export async function api<T>(path: string, init?: RequestInit): Promise<T> {
    let response: Response;
    try {
        response = await fetch(`${API_URL}${path}`, {
            ...init,
            headers: {
                // A FormData body (file upload) must keep the browser's own multipart header.
                ...(init?.body && !(init.body instanceof FormData)
                    ? { "Content-Type": "application/json" }
                    : {}),
                ...init?.headers,
            },
        });
    } catch (cause) {
        // An aborted request is not a failure; let the caller see the abort.
        if (init?.signal?.aborted) throw cause;
        throw new ApiError(
            "NETWORK_ERROR",
            `Tidak bisa terhubung ke server di ${API_URL}.`,
            0,
        );
    }

    let body: Envelope<T> | null = null;
    try {
        body = (await response.json()) as Envelope<T>;
    } catch {
        // Handled below: a response without a JSON envelope is treated as a server fault.
    }

    if (!response.ok || !body || body.data === undefined) {
        throw new ApiError(
            body?.error?.code ?? "UNEXPECTED_RESPONSE",
            body?.error?.message ?? "Server memberi jawaban yang tidak dikenali.",
            response.status,
        );
    }
    return body.data;
}
