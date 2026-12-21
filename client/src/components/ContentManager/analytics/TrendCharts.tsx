import { useMemo } from "react";
import Chart from "react-apexcharts";
import type { ApexOptions } from "apexcharts";
import {
  CHART_INK,
  FEW_POINTS,
  baseChartOptions,
  columnWidthFor,
  labelStepFor,
  useElementWidth,
} from "../dashboard/charts/chartBase";
import { SERIES_COLORS, formatAxisCount, formatCount } from "./Analytics.helpers";
import type { AnalyticsInterval, AnalyticsSeries } from "./Analytics.types";

const LineKey = ({ color, label }: { color: string; label: string }) => (
  <span className="inline-flex items-center gap-1.5 text-xs text-cms-text-muted">
    <span
      aria-hidden
      className="inline-block h-0.5 w-4 rounded-full"
      style={{ backgroundColor: color }}
    />
    {label}
  </span>
);

interface Props {
  series: AnalyticsSeries;
  interval: AnalyticsInterval;
}

// Two charts, one above the other, that share their x-axis settings (see
// chartBase), so a date sits at the same x position in both.
export default function TrendCharts({ series, interval }: Props) {
  const { categories } = series;
  // Markers on every point only while there are few enough to stay legible.
  const fewPoints = categories.length <= FEW_POINTS;

  const [wrapRef, width] = useElementWidth<HTMLDivElement>();
  const labelStep = labelStepFor(width, categories.length);
  const columnWidth = columnWidthFor(width, categories.length, 16);

  // Memoised so the charts only redraw when the data or the label spacing
  // changes: react-apexcharts treats any new formatter function as a change.
  const trafficOptions = useMemo<ApexOptions>(
    () => ({
      ...baseChartOptions({
        categories,
        peak: Math.max(0, ...series.visitors, ...series.pageViews),
        labelStep,
        formatAxis: formatAxisCount,
        formatValue: formatCount,
      }),
      colors: [SERIES_COLORS.visitors, SERIES_COLORS.pageViews],
      stroke: { width: 2, curve: "straight", lineCap: "round" },
      markers: {
        size: fewPoints ? 4 : 0,
        strokeColors: CHART_INK.surface,
        strokeWidth: 2,
        hover: { size: 5 },
      },
    }),
    [categories, series.visitors, series.pageViews, labelStep, fewPoints],
  );

  const quoteOptions = useMemo<ApexOptions>(
    () => ({
      ...baseChartOptions({
        categories,
        peak: Math.max(0, ...series.quoteRequests),
        labelStep,
        formatAxis: formatAxisCount,
        formatValue: formatCount,
      }),
      colors: [SERIES_COLORS.quoteRequests],
      fill: { opacity: 1 },
      plotOptions: {
        bar: {
          columnWidth,
          borderRadius: 4,
          borderRadiusApplication: "end",
        },
      },
    }),
    [categories, series.quoteRequests, labelStep, columnWidth],
  );

  const trafficSeries = useMemo(
    () => [
      { name: "Unique visitors", data: series.visitors },
      { name: "Page views", data: series.pageViews },
    ],
    [series.visitors, series.pageViews],
  );
  const quoteSeries = useMemo(
    () => [{ name: "Quote requests", data: series.quoteRequests }],
    [series.quoteRequests],
  );

  // Remount when the axis changes shape so no stale options are merged in.
  const shapeKey = `${interval}-${categories.length}`;

  return (
    <div ref={wrapRef}>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-2">
        <h3 className="m-0 text-sm font-semibold text-cms-text">
          Visitors and page views
        </h3>
        <div className="flex items-center gap-4">
          <LineKey color={SERIES_COLORS.visitors} label="Unique visitors" />
          <LineKey color={SERIES_COLORS.pageViews} label="Page views" />
        </div>
      </div>
      <Chart
        key={`traffic-${shapeKey}`}
        type="line"
        height={260}
        options={trafficOptions}
        series={trafficSeries}
      />

      <h3 className="mt-2 mb-0 px-2 text-sm font-semibold text-cms-text">
        Quote requests
      </h3>
      <Chart
        key={`quotes-${shapeKey}`}
        type="bar"
        height={220}
        options={quoteOptions}
        series={quoteSeries}
      />
    </div>
  );
}
