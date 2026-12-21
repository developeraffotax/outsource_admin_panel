import { useMemo, useState } from "react";
import Chart from "react-apexcharts";
import type { ApexOptions } from "apexcharts";
import { formatCompactGBP, formatGBP } from "../../../../utils/format";
import { SegmentedControl } from "../../../ui/SegmentedControl";
import LoadError from "../LoadError";
import { useDashboardData, type DateRange } from "../useDashboardData";
import {
  CHART_INK,
  FEW_POINTS,
  baseChartOptions,
  columnWidthFor,
  labelStepFor,
  useElementWidth,
} from "./chartBase";

export type ChartType = "bar" | "area" | "line";

type ChartView = "chart" | "table";

interface SeriesResponse {
  categories: string[];
  interval: "daily" | "monthly";
  sales?: number[];
  count?: number[];
}

const CHART_HEIGHT = 300;

const wholeNumber = (value: number) => value.toLocaleString("en-GB");

// One colour per measure, so sales and orders are never mistaken for each other.
const CONFIG = {
  sales: {
    url: "/api/dashboard/orders/sales",
    title: "Sales",
    color: "#257de0",
    formatAxis: (value: number) => formatCompactGBP(value),
    formatValue: formatGBP,
  },
  count: {
    url: "/api/dashboard/orders/count",
    title: "Orders",
    color: "#f47230",
    formatAxis: (value: number) => wholeNumber(Math.round(value)),
    formatValue: wholeNumber,
  },
} as const;

/** How each chart style draws its marks. */
function markOptions(
  type: ChartType,
  fewPoints: boolean,
  columnWidth: number,
): ApexOptions {
  if (type === "bar") {
    return {
      fill: { opacity: 1 },
      stroke: { width: 0 },
      plotOptions: {
        bar: {
          columnWidth,
          borderRadius: 4,
          borderRadiusApplication: "end",
        },
      },
    };
  }

  return {
    stroke: { width: 2, curve: "straight", lineCap: "round" },
    // An area is the line plus a light wash, never a solid block.
    fill: type === "area" ? { type: "solid", opacity: 0.12 } : { opacity: 1 },
    markers: {
      size: fewPoints ? 4 : 0,
      strokeColors: CHART_INK.surface,
      strokeWidth: 2,
      hover: { size: 5 },
    },
  };
}

interface Props {
  dateRange: DateRange;
  type: ChartType;
}

function SeriesChart({
  metric,
  dateRange,
  type,
}: Props & { metric: keyof typeof CONFIG }) {
  const cfg = CONFIG[metric];
  const { data, loading, error, retry } = useDashboardData<SeriesResponse>(
    cfg.url,
    dateRange,
  );
  const [view, setView] = useState<ChartView>("chart");
  const [wrapRef, width] = useElementWidth<HTMLDivElement>();

  const categories = data?.categories;
  const values = data?.[metric];
  const pointCount = categories?.length ?? 0;
  const labelStep = labelStepFor(width, pointCount);
  const fewPoints = pointCount <= FEW_POINTS;
  const columnWidth = columnWidthFor(width, pointCount, 20);

  // Memoised so the chart only redraws when its data, style or label spacing
  // changes: react-apexcharts treats any new formatter function as a change.
  const options = useMemo<ApexOptions>(
    () => ({
      ...baseChartOptions({
        categories: categories ?? [],
        peak: Math.max(0, ...(values ?? [])),
        labelStep,
        formatAxis: cfg.formatAxis,
        formatValue: cfg.formatValue,
      }),
      colors: [cfg.color],
      ...markOptions(type, fewPoints, columnWidth),
    }),
    [categories, values, labelStep, cfg, type, fewPoints, columnWidth],
  );

  const series = useMemo(
    () => [{ name: cfg.title, data: values ?? [] }],
    [cfg.title, values],
  );

  const periodHeading = data?.interval === "daily" ? "Day" : "Month";
  const isEmpty = !!values && values.every((value) => value === 0);

  return (
    <section className="cms-card" aria-label={`${cfg.title} over time`}>
      <div className="cms-card-header">
        <div>
          <h2 className="cms-card-title m-0">{cfg.title}</h2>
          <p className="m-0 text-xs text-cms-text-subtle">
            {data
              ? data.interval === "daily"
                ? "Each day in the period"
                : "Each month in the period"
              : "Loading…"}
          </p>
        </div>
        <SegmentedControl<ChartView>
          label={`Show ${cfg.title.toLowerCase()} as`}
          value={view}
          onChange={setView}
          options={[
            { label: "Chart", value: "chart" },
            { label: "Table", value: "table" },
          ]}
        />
      </div>

      <div ref={wrapRef} className="p-3" style={{ minHeight: CHART_HEIGHT + 24 }}>
        {error && (
          <div className="p-2">
            <LoadError message={error} onRetry={retry} />
          </div>
        )}

        {!data && !error && (
          <div
            className="cms-skeleton m-2"
            style={{ height: CHART_HEIGHT - 16 }}
            aria-hidden="true"
          />
        )}

        {data && (
          // While a new period loads, the previous chart stays on screen, dimmed.
          <div
            className={`transition-opacity ${loading ? "opacity-60" : ""}`}
            aria-busy={loading}
          >
            {view === "chart" ? (
              <>
                <Chart
                  // Remount when the style or the axis changes shape, so no
                  // stale options are merged in.
                  key={`${type}-${data.interval}-${pointCount}`}
                  options={options}
                  series={series}
                  type={type}
                  height={CHART_HEIGHT}
                />
                {isEmpty && (
                  <p className="m-0 pb-2 text-center text-sm text-cms-text-subtle">
                    Nothing recorded in this period.
                  </p>
                )}
              </>
            ) : (
              <div className="overflow-auto" style={{ maxHeight: CHART_HEIGHT }}>
                <table className="cms-table">
                  <thead className="sticky top-0">
                    <tr>
                      <th scope="col">{periodHeading}</th>
                      <th scope="col" className="cms-num">
                        {cfg.title}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.categories.map((label, i) => (
                      <tr key={label}>
                        <td>{label}</td>
                        <td className="cms-num">
                          {cfg.formatValue(values?.[i] ?? 0)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

export const SalesChart = (props: Props) => <SeriesChart metric="sales" {...props} />;
export const CountChart = (props: Props) => <SeriesChart metric="count" {...props} />;
