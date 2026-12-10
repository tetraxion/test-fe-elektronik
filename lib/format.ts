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
