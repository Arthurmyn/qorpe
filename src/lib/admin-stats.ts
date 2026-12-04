const TZ = "Asia/Almaty";
const DAY_MS = 86_400_000;
const labelFmt = new Intl.DateTimeFormat("ru-RU", { day: "2-digit", month: "2-digit", timeZone: TZ });

export type DayBucket = { label: string; start: Date; end: Date };

/**
 * The last `n` days (oldest first, today last) as half-open [start, end) UTC ranges.
 * Kazakhstan has been a single UTC+5 zone since 2024, so a fixed offset is exact there;
 * the labels still come from Intl with the explicit zone.
 */
export function lastDays(n: number): DayBucket[] {
  const offset = 5 * 3_600_000;
  const todayStart = Math.floor((Date.now() + offset) / DAY_MS) * DAY_MS - offset;
  return Array.from({ length: n }, (_, i) => {
    const start = new Date(todayStart - (n - 1 - i) * DAY_MS);
    return { label: labelFmt.format(new Date(start.getTime() + 12 * 3_600_000)), start, end: new Date(start.getTime() + DAY_MS) };
  });
}
