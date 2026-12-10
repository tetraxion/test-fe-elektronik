import { Suspense } from "react";
import type { Metadata } from "next";

import { ProductDetail } from "./product-detail";

export const metadata: Metadata = { title: "Detail produk" };

// With cacheComponents, a component that reads the route params must sit inside Suspense.
export default function ProductDetailPage() {
    return (
        <Suspense fallback={null}>
            <ProductDetail />
        </Suspense>
    );
}
