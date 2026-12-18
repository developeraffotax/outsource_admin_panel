import Chart from "react-apexcharts";
import { Alert, Spin } from "antd";
import type { ApexOptions } from "apexcharts";
 
import { useDashboardData, type DateRange } from "../useDashboardData";
import { formatCompactGBP, formatGBP } from "../../../../utils/format";

export type ChartType = "bar" | "area" | "line";

interface SeriesResponse {
  categories: string[];
  interval: "daily" | "monthly";
  sales?: number[];
  count?: number[];
}

const CONFIG = {
  sales: {
    url: "/api/dashboard/orders/sales",
    name: "Sales",
    yTitle: "Sales",
    color: "#14B8A6",
    axis: formatCompactGBP,
    tooltip: (v: number) => `${formatGBP(v)} sales`,
  },
  count: {
    url: "/api/dashboard/orders/count",
    name: "Orders",
    yTitle: "No. of Orders",
    color: "#1461de",
    axis: (v: number) => String(Math.round(v)),
    tooltip: (v: number) => `${v} orders`,
  },
} as const;

interface Props {
  dateRange: DateRange;
  type: ChartType;
}

function SeriesChart({ metric, dateRange, type }: Props & { metric: keyof typeof CONFIG }) {
  const cfg = CONFIG[metric];
  const { data, loading, error } = useDashboardData<SeriesResponse>(cfg.url, dateRange);

  if (error) return <Alert type="error" message={error} showIcon />;
  if (!data) {
    return (
      <div className="flex h-[400px] items-center justify-center">
        <Spin />
      </div>
    );
  }

  const categories = data.categories;

  const options: ApexOptions = {
    chart: { type, toolbar: { show: false } },
    xaxis: {
      categories,
      title: { text: data.interval === "daily" ? "Days" : "Months" },
      labels: { rotate: -45 },
    },
    yaxis: {
      title: { text: cfg.yTitle },
      min: 0,
      labels: { formatter: cfg.axis },
    },
    stroke: { curve: "smooth" },
    markers: { size: 4 },
    colors: [cfg.color],
    // Data labels get unreadable on a 31-day view, so only show them on short axes.
    dataLabels: { enabled: categories.length <= 12, formatter: cfg.axis },
    tooltip: { y: { formatter: cfg.tooltip } },
    plotOptions: { bar: { columnWidth: "40%" } },
  };

  const series = [{ name: cfg.name, data: data[metric] ?? [] }];

  return (
    <div className={`w-full transition-opacity ${loading ? "opacity-60" : ""}`}>
      <Chart
        key={`${type}-${categories.length}`}
        options={options}
        series={series}
        type={type}
        height={400}
      />
    </div>
  );
}

export const SalesChart = (props: Props) => <SeriesChart metric="sales" {...props} />;
export const CountChart = (props: Props) => <SeriesChart metric="count" {...props} />;
