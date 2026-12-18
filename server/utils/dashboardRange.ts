import dayjs from "dayjs";
import utc from "dayjs/plugin/utc.js";
import timezone from "dayjs/plugin/timezone.js";

dayjs.extend(utc);
dayjs.extend(timezone);

type Dayjs = dayjs.Dayjs;

/** Timezone used to decide which day/month an order belongs to. Read lazily so dotenv order doesn't matter. */
export const getTZ = () => process.env.DASHBOARD_TIMEZONE ?? "Europe/London";

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export type Interval = "daily" | "monthly";

export interface DashboardRange {
  start: Dayjs;
  end: Dayjs;
  interval: Interval;
  /** Equal-length period immediately before `start`, used for % change. */
  prev: { start: Dayjs; end: Dayjs };
}

const asString = (v: unknown) => (typeof v === "string" ? v : undefined);

/**
 * Reads ?start=YYYY-MM-DD&end=YYYY-MM-DD from req.query.
 * With no (or invalid) params it falls back to the last 12 months.
 */
export function resolveRange(query: Record<string, unknown>): DashboardRange {
  const tz = getTZ();
  const s = asString(query.start);
  const e = asString(query.end);

  let start: Dayjs | null = null;
  let end: Dayjs | null = null;

  if (s && e && DATE_RE.test(s) && DATE_RE.test(e)) {
    start = dayjs.tz(s, tz).startOf("day");
    end = dayjs.tz(e, tz).endOf("day");
    if (!start.isValid() || !end.isValid() || end.isBefore(start)) {
      start = end = null;
    }
  }

  if (!start || !end) {
    const now = dayjs().tz(tz);
    start = now.subtract(11, "month").startOf("month");
    end = now.endOf("day");
  }

  const spanDays = Math.max(1, Math.round(end.diff(start, "day", true)));
  const interval: Interval = spanDays <= 31 ? "daily" : "monthly";

  return {
    start,
    end,
    interval,
    prev: {
      start: start.subtract(spanDays, "day"),
      end: start.subtract(1, "millisecond"),
    },
  };
}

/** One entry per day/month in the range, so empty periods show as 0. */
export function buildBuckets(range: DashboardRange) {
  const daily = range.interval === "daily";
  const unit = daily ? "day" : "month";
  const keyFmt = daily ? "YYYY-MM-DD" : "YYYY-MM";
  const labelFmt = daily ? "DD MMM" : "MMM YYYY";

  // Iterate calendar dates in UTC so DST never skips or repeats a bucket.
  let cursor = dayjs.utc(range.start.format("YYYY-MM-DD")).startOf(unit);
  const last = dayjs.utc(range.end.format("YYYY-MM-DD"));

  const buckets: { key: string; label: string }[] = [];
  while (!cursor.isAfter(last)) {
    buckets.push({ key: cursor.format(keyFmt), label: cursor.format(labelFmt) });
    cursor = cursor.add(1, unit);
  }
  return buckets;
}