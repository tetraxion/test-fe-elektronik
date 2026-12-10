"use client";

import * as React from "react";
import {
    Alert02Icon,
    CheckmarkCircle02Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { toast } from "sonner";

import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useApi } from "@/hooks/use-api";
import {
    formatDateTime,
    formatDuration,
    formatMegabytes,
    formatNumber,
} from "@/lib/format";
import type { MonitorStatus } from "./types";

// The page asks the server again this often.
const POLL_MS = 5000;

type Health = "ok" | "database" | "api";

const HEALTH_TEXT: Record<Health, { title: string; detail: string }> = {
    ok: {
        title: "Semua layanan berjalan normal",
        detail: "API menjawab dan database tersambung.",
    },
    database: {
        title: "Database tidak menjawab",
        detail: "API masih hidup, tetapi data produk tidak bisa dibaca atau disimpan.",
    },
    api: {
        title: "API tidak menjawab",
        detail: "Halaman admin tidak bisa memuat atau menyimpan data sampai server kembali hidup.",
    },
};

// Server health for the store's technical staff: resource use, request counts, database status.
export function Pemantauan() {
    const { state, refresh } = useApi<MonitorStatus>("/api/v1/monitor");

    React.useEffect(() => {
        const timer = window.setInterval(refresh, POLL_MS);
        return () => window.clearInterval(timer);
    }, [refresh]);

    const health: Health | null =
        state.status === "loading"
            ? null
            : state.status === "error"
              ? "api"
              : state.data.status === "ok"
                ? "ok"
                : "database";

    // A toast when the health changes, so trouble is noticed even while reading another part.
    const previous = React.useRef<Health | null>(null);
    React.useEffect(() => {
        if (health === null) return;
        const before = previous.current;
        previous.current = health;
        if (before === null || before === health) return;
        if (health === "ok") toast.success("Layanan kembali normal.");
        else toast.error(HEALTH_TEXT[health].title);
    }, [health]);

    return (
        <>
            <div>
                <h1 className="text-2xl font-semibold tracking-tight">
                    Pemantauan
                </h1>
                <p className="text-muted-foreground text-sm">
                    Keadaan server, diperbarui setiap {POLL_MS / 1000} detik.
                </p>
            </div>

            {health === null ? (
                <MonitorSkeleton />
            ) : (
                <>
                    <HealthBanner health={health} />
                    {state.status === "success" && (
                        <Figures status={state.data} />
                    )}
                </>
            )}
        </>
    );
}

function HealthBanner({ health }: { health: Health }) {
    const ok = health === "ok";
    const text = HEALTH_TEXT[health];

    return (
        <Card role="status" aria-live="polite">
            <CardContent className="flex items-start gap-3">
                <HugeiconsIcon
                    icon={ok ? CheckmarkCircle02Icon : Alert02Icon}
                    strokeWidth={2}
                    aria-hidden="true"
                    className={`mt-0.5 size-5 shrink-0 ${ok ? "text-success" : "text-destructive"}`}
                />
                <div>
                    <p className="font-medium">{text.title}</p>
                    <p className="text-muted-foreground text-sm">
                        {text.detail}
                    </p>
                </div>
            </CardContent>
        </Card>
    );
}

function Figures({ status }: { status: MonitorStatus }) {
    const tiles = [
        {
            label: "Lama menyala",
            value: formatDuration(status.uptime_seconds),
            note: `Sejak ${formatDateTime(status.started_at)}`,
        },
        {
            label: "Memori dipakai",
            value: formatMegabytes(status.runtime.memory_alloc_bytes),
            note: `${formatMegabytes(status.runtime.memory_sys_bytes)} diambil dari sistem`,
        },
        {
            label: "Permintaan dilayani",
            value: formatNumber(status.requests.total),
            note: `${formatNumber(status.requests.in_flight)} sedang diproses`,
        },
        {
            label: "Error server",
            value: formatNumber(status.requests.server_errors),
            note: "Jawaban berkode 500 ke atas sejak server menyala",
        },
    ];

    const details: [string, string][] = [
        [
            "Database",
            status.database.status === "up"
                ? `Tersambung, menjawab dalam ${formatNumber(status.database.latency_ms)} md`
                : "Tidak menjawab",
        ],
        ["Proses paralel (goroutine)", formatNumber(status.runtime.goroutines)],
        ["Inti CPU", formatNumber(status.runtime.cpus)],
        [
            "Browser tersambung ke pembaruan langsung",
            formatNumber(status.live.subscribers),
        ],
        [
            "Notifikasi masalah",
            status.alerts.webhook_configured
                ? "Dikirim ke webhook dan dicatat di log server"
                : "Hanya dicatat di log server (webhook belum diatur)",
        ],
        ["Versi aplikasi", status.version],
        ["Versi Go", status.runtime.go_version],
    ];

    return (
        <>
            <section
                aria-label="Angka pemantauan"
                className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
            >
                {tiles.map((tile) => (
                    <Card key={tile.label}>
                        <CardContent className="flex flex-col gap-1">
                            <p className="text-muted-foreground text-sm">
                                {tile.label}
                            </p>
                            <p className="text-2xl font-semibold tracking-tight tabular-nums">
                                {tile.value}
                            </p>
                            <p className="text-muted-foreground text-xs">
                                {tile.note}
                            </p>
                        </CardContent>
                    </Card>
                ))}
            </section>

            <Card>
                <CardContent>
                    <dl className="grid gap-x-8 gap-y-3 text-sm sm:grid-cols-[auto_minmax(0,1fr)]">
                        {details.map(([label, value]) => (
                            <React.Fragment key={label}>
                                <dt className="text-muted-foreground">
                                    {label}
                                </dt>
                                <dd className="tabular-nums">{value}</dd>
                            </React.Fragment>
                        ))}
                    </dl>
                </CardContent>
            </Card>
        </>
    );
}

function MonitorSkeleton() {
    return (
        <div role="status" aria-label="Memuat pemantauan" className="contents">
            <Skeleton className="h-20 w-full rounded-xl" />
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[0, 1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-28 w-full rounded-xl" />
                ))}
            </div>
        </div>
    );
}
