"use client";

import * as React from "react";
import { Image01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

// Product picture at a fixed 4:3 size, so rows keep their height while images load. A missing or
// broken link shows a neutral tile instead of the browser's broken-image mark.
export function ProductThumbnail({
    src,
    name,
    className = "h-12 w-16",
}: {
    src?: string;
    name: string;
    className?: string;
}) {
    const [failedSrc, setFailedSrc] = React.useState<string | null>(null);

    if (!src || failedSrc === src) {
        return (
            <span
                className={`bg-muted text-muted-foreground flex shrink-0 items-center justify-center rounded-md ${className}`}
            >
                <HugeiconsIcon
                    icon={Image01Icon}
                    strokeWidth={2}
                    aria-hidden="true"
                    className="size-5"
                />
                <span className="sr-only">
                    {src ? "Gambar tidak bisa dimuat" : "Belum ada gambar"}
                </span>
            </span>
        );
    }

    return (
        // The link can point at any host, which next/image would need listed in advance.
        // eslint-disable-next-line @next/next/no-img-element
        <img
            src={src}
            alt={`Gambar ${name}`}
            width={64}
            height={48}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setFailedSrc(src)}
            className={`bg-muted shrink-0 rounded-md object-cover ${className}`}
        />
    );
}
