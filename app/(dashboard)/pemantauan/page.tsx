import type { Metadata } from "next";

import { Pemantauan } from "./pemantauan";

export const metadata: Metadata = { title: "Pemantauan" };

export default function PemantauanPage() {
    return <Pemantauan />;
}
