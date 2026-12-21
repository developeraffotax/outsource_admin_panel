// What every time-series chart in the admin shares: quiet chrome, a whole-number
// y-axis, date labels that never overlap and a tooltip that names every date.
// Used by the Dashboard's sales/orders charts and by analytics/TrendCharts.
import { useEffect, useRef, useState } from "react";
import type { ApexOptions } from "apexcharts";

// Chart chrome: quiet greys so the data is the only loud thing.
export const CHART_INK = {
  grid: "#e6e9ee",
  axis: "#c3cad5",
  label: "#647089",
  surface: "#ffffff",
} as const;

// Every chart gives its y-axis labels the same width, so a date sits at the
// same x position in charts that are stacked on top of each other.
// (ApexCharts' own chart "group" sync is not used: it copies one chart's option
// updates onto the others, and stacked charts here are deliberately different.)
const Y_LABEL_WIDTH = 44;
// Horizontal room one date label needs to sit level with a gap beside it, and
// what the y-axis and padding take off the chart's width.
const DATE_LABEL_WIDTH = 44;
const PLOT_CHROME_WIDTH = 80;

/** Markers and fixed-width columns only stay legible up to this many points. */
export const FEW_POINTS = 12;

/** A 0-based axis whose ticks all land on whole numbers. */
export function integerScale(peak: number): { max: number; tickAmount: number } {
  if (peak <= 0) return { max: 4, tickAmount: 4 };

  // Aim for about five steps, rounded up to a 1/2/5 multiple.
  const rough = peak / 5;
  const magnitude = 10 ** Math.floor(Math.log10(rough));
  const nice =
    [1, 2, 5, 10].map((m) => m * magnitude).find((s) => s >= rough) ?? rough;
  const step = Math.max(1, nice);
  const max = Math.ceil(peak / step) * step;

  return { max, tickAmount: max / step };
}

/** Width of an element, tracked across resizes. 0 until first measured. */
export function useElementWidth<T extends HTMLElement>() {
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

/** Show every n-th date label, so they never overlap on a narrow chart. */
export function labelStepFor(chartWidth: number, pointCount: number): number {
  if (!chartWidth) return 1;
  const slots = Math.max(
    2,
    Math.floor((chartWidth - PLOT_CHROME_WIDTH) / DATE_LABEL_WIDTH),
  );
  return Math.max(1, Math.ceil(pointCount / slots));
}

/**
 * Width in px for one column: `ideal` while the slots are roomy, narrower once
 * they are not, so neighbouring columns always keep clear air between them.
 */
export function columnWidthFor(
  chartWidth: number,
  pointCount: number,
  ideal: number,
): number {
  if (!chartWidth || pointCount === 0) return ideal;
  const slot = (chartWidth - PLOT_CHROME_WIDTH) / pointCount;
  return Math.max(2, Math.min(ideal, Math.floor(slot * 0.6)));
}

interface BaseChartConfig {
  categories: string[];
  /** Largest value plotted; sets the top of the y-axis. */
  peak: number;
  labelStep: number;
  /** Writes a y-axis tick. Receives the axis maximum so it can go compact. */
  formatAxis: (value: number, axisMax: number) => string;
  /** Writes a value in the hover tooltip. */
  formatValue: (value: number) => string;
}

/**
 * Options shared by every chart. Build the result inside `useMemo`:
 * react-apexcharts redraws whenever a formatter function changes identity.
 */
export function baseChartOptions({
  categories,
  peak,
  labelStep,
  formatAxis,
  formatValue,
}: BaseChartConfig): ApexOptions {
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
      // Centre each point in its slot, the way columns are, so a line chart
      // and a column chart of the same dates line up date for date.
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
        formatter: (value: number) => formatAxis(value, scale.max),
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
      y: { formatter: formatValue },
    },
  };
}
