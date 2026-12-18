import { ArrowDownOutlined, ArrowUpOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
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

export default function ChangeLabel({
  percent,
  dateRange,
}: {
  percent: number;
  dateRange: DateRange;
}) {
  const positive = percent >= 0;
  return (
    <span
      className={`mt-1 flex items-center text-sm font-medium ${
        positive ? "text-green-600" : "text-red-600"
      }`}
    >
      {positive ? (
        <ArrowUpOutlined className="mr-1" />
      ) : (
        <ArrowDownOutlined className="mr-1" />
      )}
      {Math.abs(percent)}% {periodLabel(dateRange)}
    </span>
  );
}
