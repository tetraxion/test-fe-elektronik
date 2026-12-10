import Link from "next/link";

import { LoginForm } from "./components/login-form";

// Full-height sign-in page: store panel on the left, form on the right, one column on mobile.
export function Login() {
    return (
        <div className="grid min-h-svh lg:grid-cols-[5fr_7fr]">
            <aside className="bg-sidebar text-sidebar-foreground hidden flex-col justify-between gap-6 p-10 lg:flex xl:p-12">
                <div className="flex items-center gap-3">
                    <span
                        aria-hidden="true"
                        className="bg-sidebar-primary text-sidebar-primary-foreground flex size-10 items-center justify-center rounded-lg text-base font-bold"
                    >
                        TE
                    </span>
                    <span className="grid leading-tight">
                        <span className="text-lg font-bold">
                            Toko Elektronik
                        </span>
                        <span className="text-sidebar-foreground/75 text-sm">
                            Admin Penjualan
                        </span>
                    </span>
                </div>
                <p className="max-w-md text-3xl leading-tight font-bold tracking-tight">
                    Daftar produk dan ringkasan toko, di satu halaman admin.
                </p>
                <p className="text-sidebar-foreground/75 text-sm">
                    Dashboard dan data produk tetap bisa dibuka tanpa masuk.
                </p>
            </aside>

            <main className="flex px-6 py-10">
                <div className="m-auto flex w-full max-w-sm flex-col gap-6">
                    <div className="flex flex-col gap-1">
                        <h1 className="text-2xl font-bold tracking-tight">
                            Masuk sebagai admin
                        </h1>
                        <p className="text-muted-foreground text-sm">
                            Pakai akun admin toko Anda.
                        </p>
                    </div>

                    <LoginForm />

                    <Link
                        href="/dashboard"
                        className="text-muted-foreground hover:text-foreground focus-visible:ring-ring/50 self-start rounded-md py-2 text-sm underline underline-offset-4 outline-none focus-visible:ring-[3px]"
                    >
                        Kembali ke dashboard
                    </Link>
                </div>
            </main>
        </div>
    );
}
