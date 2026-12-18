import { useState, type ReactNode } from "react";
import { Alert, Card, Flex, Segmented, Spin } from "antd";
import {
  EyeOutlined,
  FormOutlined,
  MessageOutlined,
  TeamOutlined,
} from "@ant-design/icons";
import ChangeLabel from "../dashboard/ChangeLabel";
import DateRangeFilter from "../dashboard/DateRangeFilter";
import { CALENDAR_PRESETS, RECENT_PRESETS } from "../dashboard/dateRangePresets";
import StatCard from "../dashboard/StatCard";
import { useDashboardData, type DateRange } from "../dashboard/useDashboardData";
import { channelLabel, formatCount, pageLabel } from "./Analytics.helpers";
import type { AnalyticsOverview } from "./Analytics.types";
import SourceBars from "./SourceBars";
import TrendCharts from "./TrendCharts";

const DEFAULT_PRESET = "Last 30 Days";
const PRESET_GROUPS = [RECENT_PRESETS, ...CALENDAR_PRESETS];

type TrendView = "chart" | "table";

const plural = (n: number, one: string, many: string) =>
  `${formatCount(n)} ${n === 1 ? one : many}`;

const EmptyNote = ({ children }: { children: ReactNode }) => (
  <p className="py-8 text-center text-sm text-gray-500">{children}</p>
);

// ── Small table primitives shared by the three tables on this page ─────────
const Th = ({ children, numeric }: { children: ReactNode; numeric?: boolean }) => (
  <th
    scope="col"
    className={`border-b border-gray-200 px-3 py-2 text-xs font-semibold uppercase tracking-wide text-gray-500 ${
      numeric ? "text-right" : "text-left"
    }`}
  >
    {children}
  </th>
);

const Td = ({ children, numeric }: { children: ReactNode; numeric?: boolean }) => (
  <td
    className={`border-b border-gray-100 px-3 py-2 text-sm text-gray-800 ${
      numeric ? "text-right tabular-nums" : "text-left"
    }`}
  >
    {children}
  </td>
);

export default function AnalyticsComponent() {
  const [dateRange, setDateRange] = useState<DateRange>(() =>
    RECENT_PRESETS.items[DEFAULT_PRESET](),
  );
  const [trendView, setTrendView] = useState<TrendView>("chart");

  const { data, loading, error } = useDashboardData<AnalyticsOverview>(
    "/api/analytics/overview",
    dateRange,
  );

  const periodHeading = data?.interval === "monthly" ? "Month" : "Day";
  const sourcesWithVisitors = data?.sources.filter((s) => s.visitors > 0).length ?? 0;

  return (
    <Flex vertical gap="middle" style={{ width: "100%" }}>
      <div>
        <h1 className="cms-page-title">Website analytics</h1>
        <p className="cms-page-subtitle">
          Visits and enquiries from the public website. Visitors are counted once per
          day and no cookies are used.
        </p>
      </div>

      {/* One filter row; every number below is scoped by it. */}
      <DateRangeFilter
        value={dateRange}
        onChange={setDateRange}
        groups={PRESET_GROUPS}
        initialLabel={DEFAULT_PRESET}
      />

      {error && <Alert type="error" title={error} showIcon />}

      {!data && !error && (
        <div className="flex h-[320px] items-center justify-center">
          <Spin />
        </div>
      )}

      {data && (
        // While a new range loads, keep the previous numbers on screen, dimmed.
        <div className={`flex flex-col gap-4 transition-opacity ${loading ? "opacity-60" : ""}`}>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Unique visitors"
              value={formatCount(data.stats.visitors)}
              icon={<TeamOutlined />}
              iconBg="bg-[#257de0]"
            >
              <ChangeLabel percent={data.stats.visitorsPercentChange} dateRange={dateRange} />
            </StatCard>

            <StatCard
              title="Page views"
              value={formatCount(data.stats.pageViews)}
              icon={<EyeOutlined />}
              iconBg="bg-[#f47230]"
            >
              <ChangeLabel percent={data.stats.pageViewsPercentChange} dateRange={dateRange} />
            </StatCard>

            <StatCard
              title="Quote requests"
              value={formatCount(data.stats.quoteRequests)}
              icon={<FormOutlined />}
              iconBg="bg-[#00b894]"
            >
              <ChangeLabel
                percent={data.stats.quoteRequestsPercentChange}
                dateRange={dateRange}
              />
            </StatCard>

            <StatCard
              title="Other enquiries"
              value={formatCount(data.stats.otherEnquiries)}
              icon={<MessageOutlined />}
              iconBg="bg-slate-700"
            >
              <ChangeLabel
                percent={data.stats.otherEnquiriesPercentChange}
                dateRange={dateRange}
              />
              <p className="mt-0.5 text-xs text-gray-500">
                {plural(data.stats.contactMessages, "message", "messages")} ·{" "}
                {plural(data.stats.callBookings, "call booking", "call bookings")}
              </p>
            </StatCard>
          </div>

          <Card
            variant="borderless"
            title="Traffic over time"
            extra={
              <Segmented<TrendView>
                size="small"
                value={trendView}
                onChange={setTrendView}
                options={[
                  { label: "Chart", value: "chart" },
                  { label: "Table", value: "table" },
                ]}
              />
            }
            styles={{ body: { padding: 12 } }}
          >
            {trendView === "chart" ? (
              <TrendCharts series={data.series} interval={data.interval} />
            ) : (
              <div className="max-h-[480px] overflow-auto">
                <table className="w-full border-collapse">
                  <thead className="sticky top-0 bg-white">
                    <tr>
                      <Th>{periodHeading}</Th>
                      <Th numeric>Unique visitors</Th>
                      <Th numeric>Page views</Th>
                      <Th numeric>Quote requests</Th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.series.categories.map((label, i) => (
                      <tr key={label}>
                        <Td>{label}</Td>
                        <Td numeric>{formatCount(data.series.visitors[i] ?? 0)}</Td>
                        <Td numeric>{formatCount(data.series.pageViews[i] ?? 0)}</Td>
                        <Td numeric>{formatCount(data.series.quoteRequests[i] ?? 0)}</Td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            <Card
              variant="borderless"
              title="Where visitors come from"
              styles={{ body: { padding: 12 } }}
            >
              {sourcesWithVisitors > 0 && (
                <p className="mb-2 px-2 text-xs text-gray-500">
                  Unique visitors by source
                  {sourcesWithVisitors > 8 && ` · top 8 of ${sourcesWithVisitors}`}
                </p>
              )}
              <SourceBars sources={data.sources} />
            </Card>

            <Card
              variant="borderless"
              title="Most viewed pages"
              styles={{ body: { padding: 12 } }}
            >
              {data.pages.length === 0 ? (
                <EmptyNote>No visits recorded in this period.</EmptyNote>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr>
                        <Th>Page</Th>
                        <Th numeric>Page views</Th>
                        <Th numeric>Unique visitors</Th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.pages.map((p) => (
                        <tr key={p.path}>
                          <Td>
                            <span className="break-all">{pageLabel(p.path)}</span>
                          </Td>
                          <Td numeric>{formatCount(p.pageViews)}</Td>
                          <Td numeric>{formatCount(p.visitors)}</Td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>
          </div>

          <Card
            variant="borderless"
            title="All traffic sources"
            styles={{ body: { padding: 12 } }}
          >
            {data.sources.length === 0 ? (
              <EmptyNote>No visits recorded in this period.</EmptyNote>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] border-collapse">
                  <thead>
                    <tr>
                      <Th>Source</Th>
                      <Th>Channel</Th>
                      <Th numeric>Unique visitors</Th>
                      <Th numeric>Page views</Th>
                      <Th numeric>Quote requests</Th>
                      <Th numeric>Other enquiries</Th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.sources.map((s) => (
                      <tr key={`${s.source}|${s.medium}`}>
                        <Td>{s.source}</Td>
                        <Td>{channelLabel(s.medium)}</Td>
                        <Td numeric>{formatCount(s.visitors)}</Td>
                        <Td numeric>{formatCount(s.pageViews)}</Td>
                        <Td numeric>{formatCount(s.quoteRequests)}</Td>
                        <Td numeric>{formatCount(s.otherEnquiries)}</Td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>
      )}
    </Flex>
  );
}
