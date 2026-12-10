"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ViewIcon, ViewOffSlashIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useSession } from "@/hooks/use-session";
import { api, ApiError } from "@/lib/api";
import { saveToken } from "@/lib/session";

type Token = { access_token: string };
type Errors = { username?: string; password?: string };

function messageFor(error: unknown) {
    if (error instanceof ApiError) {
        if (error.code === "AUTH_INVALID_CREDENTIALS") {
            return "Username atau password salah.";
        }
        if (error.code === "NETWORK_ERROR") return error.message;
    }
    return "Gagal masuk. Coba lagi sebentar lagi.";
}

// Sign-in form: checks both fields are filled, trades them for a token, then opens the dashboard.
export function LoginForm() {
    const router = useRouter();
    const session = useSession();
    const [username, setUsername] = React.useState("");
    const [password, setPassword] = React.useState("");
    const [showPassword, setShowPassword] = React.useState(false);
    const [errors, setErrors] = React.useState<Errors>({});
    const [formError, setFormError] = React.useState<string | null>(null);
    const [pending, setPending] = React.useState(false);
    const usernameRef = React.useRef<HTMLInputElement>(null);
    const passwordRef = React.useRef<HTMLInputElement>(null);

    // Someone already signed in has nothing to do here.
    const signedIn = session.status === "admin";
    React.useEffect(() => {
        if (signedIn) router.replace("/dashboard");
    }, [signedIn, router]);

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();

        const next: Errors = {};
        if (!username.trim()) next.username = "Isi username.";
        if (!password) next.password = "Isi password.";
        setErrors(next);
        setFormError(null);
        if (next.username) return usernameRef.current?.focus();
        if (next.password) return passwordRef.current?.focus();

        setPending(true);
        try {
            const token = await api<Token>("/api/v1/auth/login", {
                method: "POST",
                body: JSON.stringify({ username: username.trim(), password }),
            });
            saveToken(token.access_token);
            router.replace("/dashboard");
        } catch (error) {
            setFormError(messageFor(error));
            setPending(false);
        }
    }

    return (
        <form
            noValidate
            onSubmit={handleSubmit}
            aria-busy={pending}
            className="flex flex-col gap-4"
        >
            {formError && (
                <p
                    role="alert"
                    className="border-destructive/40 bg-destructive/10 text-destructive rounded-lg border px-4 py-3 text-sm"
                >
                    {formError}
                </p>
            )}

            <div className="flex flex-col gap-2">
                <Label htmlFor="username">Username</Label>
                <Input
                    ref={usernameRef}
                    id="username"
                    name="username"
                    autoComplete="username"
                    autoCapitalize="none"
                    spellCheck={false}
                    maxLength={60}
                    value={username}
                    onChange={(e) => {
                        setUsername(e.target.value);
                        setErrors((current) => ({
                            ...current,
                            username: undefined,
                        }));
                    }}
                    disabled={pending}
                    aria-invalid={Boolean(errors.username)}
                    aria-describedby={
                        errors.username ? "username-error" : undefined
                    }
                    className="h-11"
                />
                {errors.username && (
                    <p id="username-error" className="text-destructive text-sm">
                        {errors.username}
                    </p>
                )}
            </div>

            <div className="flex flex-col gap-2">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                    <Input
                        ref={passwordRef}
                        id="password"
                        name="password"
                        type={showPassword ? "text" : "password"}
                        autoComplete="current-password"
                        maxLength={200}
                        value={password}
                        onChange={(e) => {
                            setPassword(e.target.value);
                            setErrors((current) => ({
                                ...current,
                                password: undefined,
                            }));
                        }}
                        disabled={pending}
                        aria-invalid={Boolean(errors.password)}
                        aria-describedby={
                            errors.password ? "password-error" : undefined
                        }
                        className="h-11 pe-12"
                    />
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => setShowPassword((shown) => !shown)}
                        aria-label={
                            showPassword
                                ? "Sembunyikan password"
                                : "Tampilkan password"
                        }
                        aria-pressed={showPassword}
                        className="absolute end-1 top-1/2 -translate-y-1/2"
                    >
                        <HugeiconsIcon
                            icon={showPassword ? ViewOffSlashIcon : ViewIcon}
                            strokeWidth={2}
                            aria-hidden="true"
                        />
                    </Button>
                </div>
                {errors.password && (
                    <p id="password-error" className="text-destructive text-sm">
                        {errors.password}
                    </p>
                )}
            </div>

            <Button type="submit" disabled={pending} className="h-11 w-full">
                {pending ? "Memeriksa…" : "Masuk"}
            </Button>
        </form>
    );
}
