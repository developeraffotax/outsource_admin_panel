import dayjs from "dayjs";
import { Icon } from "../../ui/Icon";
import type { DateRange } from "./useDashboardData";

function periodLabel(dateRange: DateRange) {
  if (!dateRange) return "vs previous 12 months";
  const fmt = (d: dayjs.Dayjs) => dayjs(d.format("YYYY-MM-DD"));
  const days = fmt(dateRange[1]).diff(fmt(dateRange[0]), "day") + 1;
  if (days === 1) return "vs previous day";
  return days <= 31
    ? `vs previous ${days} days`
    : `vs previous ${Math.max(1, Math.round(days / 30))} months`;
}

/** "▲ 12% vs previous 30 days": how a number moved against the period before. */
export default function ChangeLabel({
  percent,
  dateRange,
}: {
  percent: number;
  dateRange: DateRange;
}) {
  const period = periodLabel(dateRange);

  if (percent === 0) {
    return (
      <p className="m-0 text-xs text-cms-text-subtle">No change {period}</p>
    );
  }

  const up = percent > 0;

  return (
    <p className="m-0 flex flex-wrap items-center gap-x-1.5 text-xs text-cms-text-subtle">
      {/* The arrow and the word carry the direction, not the colour alone. */}
      <span
        className={`inline-flex items-center gap-0.5 font-semibold ${
          up ? "text-cms-success" : "text-cms-danger"
        }`}
      >
        <Icon name={up ? "arrow-up" : "arrow-down"} size={12} strokeWidth={2.5} />
        <span className="sr-only">{up ? "Up" : "Down"}</span>
        {Math.abs(percent)}%
      </span>
      {period}
    </p>
  );
}
