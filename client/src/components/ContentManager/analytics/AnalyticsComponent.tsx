import { useState, type ReactNode } from "react";
import { EmptyState } from "../../ui/EmptyState";
import { PageHeader } from "../../ui/PageHeader";
import { SegmentedControl } from "../../ui/SegmentedControl";
import AntdTheme from "../dashboard/AntdTheme";
import ChangeLabel from "../dashboard/ChangeLabel";
import DateRangeFilter from "../dashboard/DateRangeFilter";
import LoadError from "../dashboard/LoadError";
import { CALENDAR_PRESETS, RECENT_PRESETS } from "../dashboard/dateRangePresets";
import StatCard from "../dashboard/StatCard";
import { useDashboardData, type DateRange } from "../dashboard/useDashboardData";
import {
  channelLabel,
  formatCount,
  pageLabel,
  plural,
} from "./Analytics.helpers";
import type { AnalyticsOverview } from "./Analytics.types";
import SourceBars, { MAX_SOURCE_BARS } from "./SourceBars";
import TrendCharts from "./TrendCharts";

const DEFAULT_PRESET = "Last 30 days";
const PRESET_GROUPS = [RECENT_PRESETS, ...CALENDAR_PRESETS];

type TrendView = "chart" | "table";

const NoVisits = () => (
  <EmptyState
    icon="analytics"
    title="No visits in this period"
    text="Try a longer period with the date filter above."
  />
);

type PanelProps = {
  title: string;
  /** One line under the title saying what the numbers are. */
  note?: ReactNode;
  /** Control shown on the right of the header. */
  action?: ReactNode;
  children: ReactNode;
};

const Panel = ({ title, note, action, children }: PanelProps) => (
  <section className="cms-card" aria-label={title}>
    <div className="cms-card-header">
      <div>
        <h2 className="cms-card-title m-0">{title}</h2>
        {note && <p className="m-0 text-xs text-cms-text-subtle">{note}</p>}
      </div>
      {action}
    </div>
    {children}
  </section>
);

const PageSkeleton = () => (
  <div className="space-y-5" aria-hidden="true">
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {[0, 1, 2, 3].map((tile) => (
        <div key={tile} className="cms-skeleton h-28 rounded-xl" />
      ))}
    </div>
    <div className="cms-skeleton h-96 rounded-xl" />
  </div>
);

export default function AnalyticsComponent() {
  const [dateRange, setDateRange] = useState<DateRange>(() =>
    RECENT_PRESETS.items[DEFAULT_PRESET](),
  );
  const [trendView, setTrendView] = useState<TrendView>("chart");

  const { data, loading, error, retry } = useDashboardData<AnalyticsOverview>(
    "/api/analytics/overview",
    dateRange,
  );

  const periodHeading = data?.interval === "monthly" ? "Month" : "Day";
  const sourcesWithVisitors =
    data?.sources.filter((s) => s.visitors > 0).length ?? 0;

  return (
    <AntdTheme>
      <PageHeader
        title="Analytics"
        description="Visits and enquiries from the public website. A visitor is counted once per day, and no cookies are used."
      />

      {/* One filter row; every number below is scoped by it. */}
      <div className="mb-5">
        <DateRangeFilter
          value={dateRange}
          onChange={setDateRange}
          groups={PRESET_GROUPS}
          initialPreset={DEFAULT_PRESET}
        />
      </div>

      {error && (
        <div className="mb-5">
          <LoadError message={error} onRetry={retry} />
        </div>
      )}

      {!data && !error && <PageSkeleton />}

      {data && (
        // While a new period loads, the previous numbers stay on screen, dimmed.
        <div
          className={`space-y-5 transition-opacity ${loading ? "opacity-60" : ""}`}
          aria-busy={loading}
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Unique visitors"
              value={formatCount(data.stats.visitors)}
              icon="users"
            >
              <ChangeLabel
                percent={data.stats.visitorsPercentChange}
                dateRange={dateRange}
              />
            </StatCard>

            <StatCard
              title="Page views"
              value={formatCount(data.stats.pageViews)}
              icon="eye"
            >
              <ChangeLabel
                percent={data.stats.pageViewsPercentChange}
                dateRange={dateRange}
              />
            </StatCard>

            <StatCard
              title="Quote requests"
              value={formatCount(data.stats.quoteRequests)}
              icon="form"
            >
              <ChangeLabel
                percent={data.stats.quoteRequestsPercentChange}
                dateRange={dateRange}
              />
            </StatCard>

            <StatCard
              title="Other enquiries"
              value={formatCount(data.stats.otherEnquiries)}
              icon="message"
            >
              <ChangeLabel
                percent={data.stats.otherEnquiriesPercentChange}
                dateRange={dateRange}
              />
              <p className="m-0 text-xs text-cms-text-subtle">
                {plural(data.stats.contactMessages, "message", "messages")} ·{" "}
                {plural(data.stats.callBookings, "call booking", "call bookings")}
              </p>
            </StatCard>
          </div>

          <Panel
            title="Traffic over time"
            note={
              data.interval === "monthly"
                ? "Each month in the period"
                : "Each day in the period"
            }
            action={
              <SegmentedControl<TrendView>
                label="Show traffic as"
                value={trendView}
                onChange={setTrendView}
                options={[
                  { label: "Chart", value: "chart" },
                  { label: "Table", value: "table" },
                ]}
              />
            }
          >
            {trendView === "chart" ? (
              <div className="p-3">
                <TrendCharts series={data.series} interval={data.interval} />
              </div>
            ) : (
              <div className="max-h-120 overflow-auto">
                <table className="cms-table">
                  <thead className="sticky top-0">
                    <tr>
                      <th scope="col">{periodHeading}</th>
                      <th scope="col" className="cms-num">
                        Unique visitors
                      </th>
                      <th scope="col" className="cms-num">
                        Page views
                      </th>
                      <th scope="col" className="cms-num">
                        Quote requests
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.series.categories.map((label, i) => (
                      <tr key={label}>
                        <td>{label}</td>
                        <td className="cms-num">
                          {formatCount(data.series.visitors[i] ?? 0)}
                        </td>
                        <td className="cms-num">
                          {formatCount(data.series.pageViews[i] ?? 0)}
                        </td>
                        <td className="cms-num">
                          {formatCount(data.series.quoteRequests[i] ?? 0)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Panel>

          <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
            <Panel
              title="Where visitors come from"
              note={
                sourcesWithVisitors > MAX_SOURCE_BARS
                  ? `Unique visitors by source · top ${MAX_SOURCE_BARS} of ${sourcesWithVisitors}`
                  : "Unique visitors by source"
              }
            >
              {sourcesWithVisitors === 0 ? (
                <NoVisits />
              ) : (
                <div className="p-3">
                  <SourceBars sources={data.sources} />
                </div>
              )}
            </Panel>

            <Panel title="Most viewed pages">
              {data.pages.length === 0 ? (
                <NoVisits />
              ) : (
                <div className="cms-table-wrap">
                  <table className="cms-table">
                    <thead>
                      <tr>
                        <th scope="col">Page</th>
                        <th scope="col" className="cms-num">
                          Page views
                        </th>
                        <th scope="col" className="cms-num">
                          Unique visitors
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.pages.map((p) => (
                        <tr key={p.path}>
                          <td>
                            <span className="break-all">{pageLabel(p.path)}</span>
                          </td>
                          <td className="cms-num">{formatCount(p.pageViews)}</td>
                          <td className="cms-num">{formatCount(p.visitors)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Panel>
          </div>

          <Panel
            title="All traffic sources"
            note="Every source in the period, with the enquiries it led to"
          >
            {data.sources.length === 0 ? (
              <NoVisits />
            ) : (
              <div className="cms-table-wrap">
                <table className="cms-table min-w-160">
                  <thead>
                    <tr>
                      <th scope="col">Source</th>
                      <th scope="col">Channel</th>
                      <th scope="col" className="cms-num">
                        Unique visitors
                      </th>
                      <th scope="col" className="cms-num">
                        Page views
                      </th>
                      <th scope="col" className="cms-num">
                        Quote requests
                      </th>
                      <th scope="col" className="cms-num">
                        Other enquiries
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.sources.map((s) => (
                      <tr key={`${s.source}|${s.medium}`}>
                        <td>{s.source}</td>
                        <td className="text-cms-text-muted">
                          {channelLabel(s.medium)}
                        </td>
                        <td className="cms-num">{formatCount(s.visitors)}</td>
                        <td className="cms-num">{formatCount(s.pageViews)}</td>
                        <td className="cms-num">
                          {formatCount(s.quoteRequests)}
                        </td>
                        <td className="cms-num">
                          {formatCount(s.otherEnquiries)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Panel>
        </div>
      )}
    </AntdTheme>
  );
}
