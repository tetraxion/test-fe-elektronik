const rupiah = new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
});

const compact = new Intl.NumberFormat("id-ID", {
    notation: "compact",
    maximumFractionDigits: 1,
});

const whole = new Intl.NumberFormat("id-ID");

// Rp 12.000.000
export function formatRupiah(value: number) {
    return rupiah.format(value);
}

// 12 jt, for chart axes where the full figure does not fit.
export function formatCompact(value: number) {
    return compact.format(value);
}

export function formatNumber(value: number) {
    return whole.format(value);
}

const dateTime = new Intl.DateTimeFormat("id-ID", {
    dateStyle: "long",
    timeStyle: "short",
});

// "10 Desember 2026 pukul 14.05" from an ISO timestamp, in the visitor's time zone.
export function formatDateTime(value: string) {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? "-" : dateTime.format(date);
}

const megabytes = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 1 });

// 12,5 MB
export function formatMegabytes(bytes: number) {
    return `${megabytes.format(bytes / (1024 * 1024))} MB`;
}

// "2 hari 3 jam", "5 menit 12 detik": the two largest units, enough to read at a glance.
export function formatDuration(totalSeconds: number) {
    const units: [string, number][] = [
        ["hari", 86400],
        ["jam", 3600],
        ["menit", 60],
        ["detik", 1],
    ];
    let rest = Math.max(0, Math.floor(totalSeconds));
    const parts: string[] = [];
    for (const [label, size] of units) {
        const count = Math.floor(rest / size);
        rest -= count * size;
        if (count > 0 || (label === "detik" && parts.length === 0)) {
            parts.push(`${formatNumber(count)} ${label}`);
        }
        if (parts.length === 2) break;
    }
    return parts.join(" ");
}
