import { Tooltip } from "antd";
import { SERIES_COLORS, channelLabel, formatCount } from "./Analytics.helpers";
import type { SourceRow } from "./Analytics.types";

const MAX_BARS = 8;

const plural = (n: number, one: string, many: string) =>
  `${formatCount(n)} ${n === 1 ? one : many}`;

/** Ranked bars: unique visitors per traffic source, biggest first. */
export default function SourceBars({ sources }: { sources: SourceRow[] }) {
  const rows = sources.filter((s) => s.visitors > 0).slice(0, MAX_BARS);
  const peak = Math.max(1, ...rows.map((s) => s.visitors));

  if (rows.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-gray-500">
        No visits recorded in this period.
      </p>
    );
  }

  return (
    <ul className="m-0 flex list-none flex-col gap-1 p-0">
      {rows.map((s) => (
        <Tooltip
          key={`${s.source}|${s.medium}`}
          placement="topLeft"
          title={
            <span>
              <strong>{plural(s.visitors, "visitor", "visitors")}</strong> from {s.source} (
              {channelLabel(s.medium)})
              <br />
              {plural(s.pageViews, "page view", "page views")} ·{" "}
              {plural(s.quoteRequests, "quote request", "quote requests")}
            </span>
          }
        >
          <li
            tabIndex={0}
            className="grid grid-cols-[minmax(0,8.5rem)_1fr] items-center gap-3 rounded-md px-2 py-1.5 outline-none hover:bg-gray-50 focus-visible:bg-gray-50 focus-visible:ring-2 focus-visible:ring-sky-400"
          >
            <span className="truncate text-sm text-gray-700">{s.source}</span>
            <span className="flex min-w-0 items-center gap-2 border-l border-[#c2c2c2]">
              <span
                aria-hidden
                className="block h-4 rounded-r"
                style={{
                  // Leaves room for the value label at the tip of the longest bar.
                  width: `calc((100% - 3.5rem) * ${s.visitors / peak})`,
                  minWidth: 2,
                  backgroundColor: SERIES_COLORS.visitors,
                }}
              />
              <span className="text-sm tabular-nums text-gray-800">
                {formatCount(s.visitors)}
              </span>
            </span>
          </li>
        </Tooltip>
      ))}
    </ul>
  );
}
