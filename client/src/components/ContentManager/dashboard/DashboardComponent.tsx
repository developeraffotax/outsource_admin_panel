import { useState } from "react";
import { Link } from "react-router-dom";
import { Icon } from "../../ui/Icon";
import { PageHeader } from "../../ui/PageHeader";
import { SegmentedControl } from "../../ui/SegmentedControl";
import AntdTheme from "./AntdTheme";
import DateRangeFilter from "./DateRangeFilter";
import PerformanceStats from "./PerformanceStats";
import { CountChart, SalesChart, type ChartType } from "./charts/SeriesChart";
import type { DateRange } from "./useDashboardData";

export default function DashboardComponent() {
  const [chartType, setChartType] = useState<ChartType>("bar");
  // No range means "no filter": the API then returns the last 12 months.
  const [dateRange, setDateRange] = useState<DateRange>(null);

  return (
    <AntdTheme>
      <PageHeader
        title="Dashboard"
        description="Sales and orders from the website checkout."
        actions={
          <Link to="/orders" className="cms-btn-secondary">
            View all orders
            <Icon name="chevron-right" size={16} />
          </Link>
        }
      />

      {/* One filter row; every number and chart below is scoped by it. */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <DateRangeFilter value={dateRange} onChange={setDateRange} />
        <SegmentedControl<ChartType>
          label="Chart style"
          value={chartType}
          onChange={setChartType}
          options={[
            { label: "Bars", value: "bar" },
            { label: "Line", value: "line" },
            { label: "Area", value: "area" },
          ]}
        />
      </div>

      <PerformanceStats dateRange={dateRange} />

      <div className="mt-5 grid gap-5 xl:grid-cols-2">
        <SalesChart dateRange={dateRange} type={chartType} />
        <CountChart dateRange={dateRange} type={chartType} />
      </div>
    </AntdTheme>
  );
}
