import { afterEach, describe, expect, it, vi } from "vitest";

import { clearToken, getToken, saveToken, subscribeToken } from "./session";

// A stand-in for the browser's window: storage in a Map, and the listeners it was given.
function fakeWindow() {
    const store = new Map<string, string>();
    const storageListeners = new Set<() => void>();
    return {
        store,
        storageListeners,
        localStorage: {
            getItem: (key: string) => store.get(key) ?? null,
            setItem: (key: string, value: string) => void store.set(key, value),
            removeItem: (key: string) => void store.delete(key),
        },
        addEventListener: (_type: string, listener: () => void) => void storageListeners.add(listener),
        removeEventListener: (_type: string, listener: () => void) => void storageListeners.delete(listener),
    };
}

// A browser that refuses storage, as private mode or a policy can.
function blockedWindow() {
    const refuse = () => {
        throw new DOMException("denied", "SecurityError");
    };
    return {
        localStorage: { getItem: refuse, setItem: refuse, removeItem: refuse },
        addEventListener: () => {},
        removeEventListener: () => {},
    };
}

afterEach(() => {
    vi.unstubAllGlobals();
});

describe("session token", () => {
    it("is absent until someone signs in", () => {
        vi.stubGlobal("window", fakeWindow());

        expect(getToken()).toBeNull();
    });

    it("is kept after saving and gone after clearing", () => {
        vi.stubGlobal("window", fakeWindow());

        saveToken("token-uji");
        expect(getToken()).toBe("token-uji");

        clearToken();
        expect(getToken()).toBeNull();
    });

    it("is stored under one fixed key", () => {
        const win = fakeWindow();
        vi.stubGlobal("window", win);

        saveToken("token-uji");

        expect([...win.store.keys()]).toEqual(["elektronik.access_token"]);
    });

    it("tells subscribers when the admin signs in or out", () => {
        vi.stubGlobal("window", fakeWindow());
        const listener = vi.fn();
        const unsubscribe = subscribeToken(listener);

        saveToken("token-uji");
        clearToken();
        expect(listener).toHaveBeenCalledTimes(2);

        unsubscribe();
        saveToken("token-lain");
        expect(listener).toHaveBeenCalledTimes(2);
    });

    // Signing out in one tab reaches the others through the browser's storage event.
    it("listens to the storage event while subscribed", () => {
        const win = fakeWindow();
        vi.stubGlobal("window", win);
        const listener = vi.fn();

        const unsubscribe = subscribeToken(listener);
        expect(win.storageListeners.has(listener)).toBe(true);

        unsubscribe();
        expect(win.storageListeners.has(listener)).toBe(false);
    });

    it("treats the visitor as signed out when storage is blocked", () => {
        vi.stubGlobal("window", blockedWindow());

        expect(getToken()).toBeNull();
        expect(() => saveToken("token-uji")).not.toThrow();
        expect(() => clearToken()).not.toThrow();
        expect(getToken()).toBeNull();
    });

    it("still tells subscribers when storage is blocked", () => {
        vi.stubGlobal("window", blockedWindow());
        const listener = vi.fn();
        const unsubscribe = subscribeToken(listener);

        saveToken("token-uji");

        expect(listener).toHaveBeenCalledTimes(1);
        unsubscribe();
    });
});
