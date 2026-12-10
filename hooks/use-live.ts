"use client";

import * as React from "react";

import { API_URL } from "@/lib/api";

// Calls onEvent each time the server announces `topic` on its event stream (Server-Sent Events).
// The browser reconnects by itself after a drop; onEvent also runs then, to catch up on anything
// announced while the stream was down.
export function useLive(topic: string, onEvent: () => void) {
    const handler = React.useRef(onEvent);
    React.useEffect(() => {
        handler.current = onEvent;
    }, [onEvent]);

    React.useEffect(() => {
        // Older browsers without EventSource simply get no live updates.
        if (typeof EventSource === "undefined") return;

        const source = new EventSource(`${API_URL}/api/v1/events`);
        const notify = () => handler.current();
        let connectedBefore = false;
        const onReady = () => {
            if (connectedBefore) notify();
            connectedBefore = true;
        };
        source.addEventListener(topic, notify);
        source.addEventListener("ready", onReady);
        return () => {
            source.removeEventListener(topic, notify);
            source.removeEventListener("ready", onReady);
            source.close();
        };
    }, [topic]);
}
