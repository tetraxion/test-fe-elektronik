"use client";

import * as React from "react";

import { api } from "@/lib/api";

export type ApiState<T> =
    | { status: "loading" }
    | { status: "error"; error: Error }
    | { status: "success"; data: T };

// Loads `path` once and again on reload() or refresh(). A request still in flight when the path changes or the
// component unmounts is aborted, so a late answer never overwrites a newer one.
export function useApi<T>(path: string) {
    const [state, setState] = React.useState<ApiState<T>>({
        status: "loading",
    });
    const [attempt, setAttempt] = React.useState(0);

    React.useEffect(() => {
        const controller = new AbortController();
        api<T>(path, { signal: controller.signal })
            .then((data) => setState({ status: "success", data }))
            .catch((error: Error) => {
                if (controller.signal.aborted) return;
                setState({ status: "error", error });
            });
        return () => controller.abort();
    }, [path, attempt]);

    const reload = React.useCallback(() => {
        setState({ status: "loading" });
        setAttempt((n) => n + 1);
    }, []);

    // Like reload(), but what is on screen stays until the new answer arrives. For background
    // updates (live events, polling), where a loading skeleton would make the page flicker.
    const refresh = React.useCallback(() => setAttempt((n) => n + 1), []);

    return { state, reload, refresh };
}
