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
