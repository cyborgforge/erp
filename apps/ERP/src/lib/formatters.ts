export { formatINR, formatCompactINR } from "@erp/ui/lib/format-currency";

const inrPreciseFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const dateDisplayFormatter = new Intl.DateTimeFormat("en-IN", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export function formatINRPrecise(amount: number): string {
  return inrPreciseFormatter.format(amount);
}

export function roundCurrency(amount: number): number {
  return Math.round(amount * 100) / 100;
}

export function formatDisplayDate(isoDate: string): string {
  const parsed = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) {
    return isoDate;
  }
  return dateDisplayFormatter.format(parsed);
}

export function getTodayIsoDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function calculateDaysBetween(
  targetIsoDate: string,
  referenceIsoDate: string = getTodayIsoDate(),
): number {
  const [tYear, tMonth, tDay] = targetIsoDate.split("-").map(Number);
  const [rYear, rMonth, rDay] = referenceIsoDate.split("-").map(Number);

  if (
    !tYear ||
    !tMonth ||
    !tDay ||
    !rYear ||
    !rMonth ||
    !rDay
  ) {
    return 0;
  }

  const targetUtc = Date.UTC(tYear, tMonth - 1, tDay);
  const referenceUtc = Date.UTC(rYear, rMonth - 1, rDay);
  return Math.round((targetUtc - referenceUtc) / 86_400_000);
}
