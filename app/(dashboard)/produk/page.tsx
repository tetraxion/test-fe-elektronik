import type { Metadata } from "next";

import { Produk } from "./produk";

export const metadata: Metadata = { title: "Produk" };

export default function ProdukPage() {
    return <Produk />;
}
