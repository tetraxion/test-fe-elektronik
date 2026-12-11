import { describe, expect, it } from "vitest";

import {
    formatCompact,
    formatDateTime,
    formatDuration,
    formatMegabytes,
    formatNumber,
    formatRupiah,
} from "./format";

// Intl separates "Rp" from the figure with a non-breaking space; the tests read it as a plain one.
const plain = (text: string) => text.replace(/\s/g, " ");

describe("formatRupiah", () => {
    it.each([
        [0, "Rp 0"],
        [999, "Rp 999"],
        [1000, "Rp 1.000"],
        [3200000, "Rp 3.200.000"],
        [12000000, "Rp 12.000.000"],
        [35200000, "Rp 35.200.000"],
    ])("writes %d as %s", (value, want) => {
        expect(plain(formatRupiah(value))).toBe(want);
    });

    it("drops the fraction, since prices are whole rupiah", () => {
        expect(plain(formatRupiah(11733333.4))).toBe("Rp 11.733.333");
    });
});

describe("formatCompact", () => {
    it("shortens millions for the chart axis", () => {
        expect(plain(formatCompact(12000000))).toBe("12 jt");
        expect(plain(formatCompact(3200000))).toBe("3,2 jt");
    });

    it("leaves small numbers as they are", () => {
        expect(formatCompact(0)).toBe("0");
        expect(formatCompact(500)).toBe("500");
    });
});

describe("formatNumber", () => {
    it("groups thousands with a dot", () => {
        expect(formatNumber(1234567)).toBe("1.234.567");
        expect(formatNumber(53)).toBe("53");
    });
});

describe("formatDateTime", () => {
    it("writes the month in Indonesian", () => {
        // Midday UTC is the same calendar day in every time zone the app is used in.
        expect(formatDateTime("2026-12-10T12:00:00Z")).toContain("10 Desember 2026");
    });

    it("gives a dash for a value that is not a date", () => {
        expect(formatDateTime("bukan tanggal")).toBe("-");
        expect(formatDateTime("")).toBe("-");
    });
});

describe("formatMegabytes", () => {
    it("writes bytes as megabytes with a decimal comma", () => {
        expect(formatMegabytes(0)).toBe("0 MB");
        expect(formatMegabytes(2 * 1024 * 1024)).toBe("2 MB");
        expect(formatMegabytes(12.5 * 1024 * 1024)).toBe("12,5 MB");
    });
});

describe("formatDuration", () => {
    it.each([
        [0, "0 detik"],
        [12, "12 detik"],
        [60, "1 menit"],
        [312, "5 menit 12 detik"],
        [3600, "1 jam"],
        [3725, "1 jam 2 menit"],
        [183600, "2 hari 3 jam"],
    ])("writes %d seconds as %s", (seconds, want) => {
        expect(formatDuration(seconds)).toBe(want);
    });

    it("keeps only the two largest units", () => {
        expect(formatDuration(90061)).toBe("1 hari 1 jam");
    });

    it("treats a negative or fractional value as whole seconds from zero", () => {
        expect(formatDuration(-5)).toBe("0 detik");
        expect(formatDuration(59.9)).toBe("59 detik");
    });
});
