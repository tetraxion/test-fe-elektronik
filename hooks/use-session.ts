"use client";

import * as React from "react";

import { api, ApiError } from "@/lib/api";
import { clearToken, getToken, subscribeToken } from "@/lib/session";

export type Admin = { id: number; username: string; name: string };

export type Session =
    | { status: "loading" }
    | { status: "guest" }
    | { status: "admin"; admin: Admin };

// undefined on the server and during hydration, where localStorage cannot be read yet.
const getServerToken = () => undefined;

// Who is signed in. A stored token is checked against the API; one it rejects is dropped.
export function useSession(): Session {
    const token = React.useSyncExternalStore<string | null | undefined>(
        subscribeToken,
        getToken,
        getServerToken,
    );
    const [checked, setChecked] = React.useState<{
        token: string;
        admin: Admin | null;
    } | null>(null);

    React.useEffect(() => {
        if (!token) return;
        const controller = new AbortController();
        api<Admin>("/api/v1/auth/me", {
            signal: controller.signal,
            headers: { Authorization: `Bearer ${token}` },
        })
            .then((admin) => setChecked({ token, admin }))
            .catch((error: unknown) => {
                if (controller.signal.aborted) return;
                // Only a rejected token signs the admin out; an unreachable server keeps the token.
                if (error instanceof ApiError && error.status === 401) {
                    clearToken();
                    return;
                }
                setChecked({ token, admin: null });
            });
        return () => controller.abort();
    }, [token]);

    if (token === undefined) return { status: "loading" };
    if (token === null) return { status: "guest" };
    if (checked?.token !== token) return { status: "loading" };
    return checked.admin
        ? { status: "admin", admin: checked.admin }
        : { status: "guest" };
}
