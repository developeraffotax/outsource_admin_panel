import { useEffect, useMemo, useRef, useState } from "react";
import Chart from "react-apexcharts";
import type { ApexOptions } from "apexcharts";
import {
  CHART_INK,
  SERIES_COLORS,
  axisFormatter,
  formatCount,
  integerScale,
} from "./Analytics.helpers";
import type { AnalyticsInterval, AnalyticsSeries } from "./Analytics.types";

// The two charts share their x-axis settings and y-label width, so a date sits
// at the same x position in both. (ApexCharts' own chart "group" sync is not
// used: it copies one chart's option updates onto the other, and these two
// charts are deliberately different.)
const Y_LABEL_WIDTH = 44;
// Horizontal room one date label needs to sit level with a gap beside it, and
// what the y-axis and padding take off the chart's width.
const DATE_LABEL_WIDTH = 44;
const PLOT_CHROME_WIDTH = 80;

/** Width of an element, tracked across resizes. 0 until first measured. */
function useElementWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      const next = Math.round(entry.contentRect.width);
      // A hidden element reports 0; keep the last real width in that case.
      if (next > 0) setWidth(next);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return [ref, width] as const;
}

interface ChartConfig {
  categories: string[];
  peak: number;
  /** Show every n-th date label so they never overlap on narrow screens. */
  labelStep: number;
}

const baseOptions = ({ categories, peak, labelStep }: ChartConfig): ApexOptions => {
  const scale = integerScale(peak);
  const labelled = new Set(categories.filter((_, i) => i % labelStep === 0));

  return {
    chart: {
      fontFamily: "inherit",
      toolbar: { show: false },
      zoom: { enabled: false },
    },
    dataLabels: { enabled: false },
    legend: { show: false },
    grid: {
      borderColor: CHART_INK.grid,
      strokeDashArray: 0,
      xaxis: { lines: { show: false } },
      padding: { right: 16 },
    },
    xaxis: {
      categories,
      // Centre each point in its slot, the way columns are, so the line chart
      // and the column chart below it line up date for date.
      tickPlacement: "between",
      labels: {
        rotate: -45,
        hideOverlappingLabels: false,
        style: { colors: CHART_INK.label, fontSize: "11px" },
        formatter: (value: string) => (labelled.has(value) ? value : ""),
      },
      axisBorder: { color: CHART_INK.axis },
      axisTicks: { show: false },
      crosshairs: {
        show: true,
        stroke: { color: CHART_INK.axis, width: 1, dashArray: 0 },
      },
      tooltip: { enabled: false },
    },
    yaxis: {
      min: 0,
      max: scale.max,
      tickAmount: scale.tickAmount,
      labels: {
        minWidth: Y_LABEL_WIDTH,
        maxWidth: Y_LABEL_WIDTH,
        style: { colors: CHART_INK.label, fontSize: "11px" },
        formatter: axisFormatter(scale.max),
      },
    },
    tooltip: {
      shared: true,
      intersect: false,
      // Every date keeps its name in the tooltip, labelled on the axis or not.
      x: {
        formatter: (_value: number, opts?: { dataPointIndex?: number }) =>
          categories[opts?.dataPointIndex ?? -1] ?? "",
      },
      y: { formatter: formatCount },
    },
  };
};

const LineKey = ({ color, label }: { color: string; label: string }) => (
  <span className="inline-flex items-center gap-1.5 text-xs text-gray-600">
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

export default function TrendCharts({ series, interval }: Props) {
  const { categories } = series;
  // Markers on every point only while there are few enough to stay legible.
  const fewPoints = categories.length <= 12;

  const [wrapRef, width] = useElementWidth<HTMLDivElement>();
  const labelSlots = Math.max(2, Math.floor((width - PLOT_CHROME_WIDTH) / DATE_LABEL_WIDTH));
  const labelStep = width ? Math.max(1, Math.ceil(categories.length / labelSlots)) : 1;

  // Memoised so the charts only redraw when the data or the label spacing
  // changes: react-apexcharts treats any new formatter function as a change.
  const trafficOptions = useMemo<ApexOptions>(
    () => ({
      ...baseOptions({
        categories,
        peak: Math.max(0, ...series.visitors, ...series.pageViews),
        labelStep,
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
      ...baseOptions({
        categories,
        peak: Math.max(0, ...series.quoteRequests),
        labelStep,
      }),
      colors: [SERIES_COLORS.quoteRequests],
      fill: { opacity: 1 },
      plotOptions: {
        bar: {
          // Thin columns: a fixed 16px while slots are wide, a share of the
          // slot once there are too many for that.
          columnWidth: fewPoints ? 16 : "45%",
          borderRadius: 4,
          borderRadiusApplication: "end",
        },
      },
    }),
    [categories, series.quoteRequests, labelStep, fewPoints],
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
        <h4 className="text-sm font-semibold text-gray-800">Visitors and page views</h4>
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

      <h4 className="mt-2 px-2 text-sm font-semibold text-gray-800">Quote requests</h4>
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
