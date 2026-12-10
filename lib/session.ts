// The access token of the signed-in admin, kept in localStorage so a reload stays signed in.
// Signing out drops it: the API keeps no session.

const KEY = "elektronik.access_token";
const listeners = new Set<() => void>();

function notify() {
    listeners.forEach((listener) => listener());
}

export function getToken(): string | null {
    try {
        return window.localStorage.getItem(KEY);
    } catch {
        // Storage can be blocked (private mode, browser policy): treat the visitor as signed out.
        return null;
    }
}

export function saveToken(token: string) {
    try {
        window.localStorage.setItem(KEY, token);
    } catch {
        // Without storage the sign-in cannot be kept; the caller still sees a signed-out state.
    }
    notify();
}

export function clearToken() {
    try {
        window.localStorage.removeItem(KEY);
    } catch {
        // Nothing stored, nothing to remove.
    }
    notify();
}

// For useSyncExternalStore; the storage event covers signing in or out in another tab.
export function subscribeToken(listener: () => void) {
    listeners.add(listener);
    window.addEventListener("storage", listener);
    return () => {
        listeners.delete(listener);
        window.removeEventListener("storage", listener);
    };
}
