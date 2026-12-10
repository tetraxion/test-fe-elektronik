import type { Metadata } from "next";

export const metadata: Metadata = { title: "Produk" };

export default function ProdukPage() {
    return (
        <>
            <h1 className="text-2xl font-semibold tracking-tight">Produk</h1>
            <p className="text-muted-foreground text-sm">
                Tabel produk dan form tambah, edit, hapus belum dipasang di
                halaman ini.
            </p>
        </>
    );
}
