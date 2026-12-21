import { Tooltip } from "antd";
import { CHART_INK } from "../dashboard/charts/chartBase";
import {
  SERIES_COLORS,
  channelLabel,
  formatCount,
  plural,
} from "./Analytics.helpers";
import type { SourceRow } from "./Analytics.types";

export const MAX_SOURCE_BARS = 8;

/** Ranked bars: unique visitors per traffic source, biggest first. */
export default function SourceBars({ sources }: { sources: SourceRow[] }) {
  const rows = sources.filter((s) => s.visitors > 0).slice(0, MAX_SOURCE_BARS);
  const peak = Math.max(1, ...rows.map((s) => s.visitors));

  return (
    <ul className="m-0 flex list-none flex-col gap-1 p-0">
      {rows.map((s) => (
        <Tooltip
          key={`${s.source}|${s.medium}`}
          placement="topLeft"
          title={
            <span>
              <strong>{plural(s.visitors, "visitor", "visitors")}</strong> from{" "}
              {s.source} ({channelLabel(s.medium)})
              <br />
              {plural(s.pageViews, "page view", "page views")} ·{" "}
              {plural(s.quoteRequests, "quote request", "quote requests")}
            </span>
          }
        >
          <li
            tabIndex={0}
            className="grid grid-cols-[minmax(0,8.5rem)_1fr] items-center gap-3 rounded-md px-2 py-1.5 hover:bg-cms-surface-soft focus-visible:bg-cms-surface-soft"
          >
            <span className="truncate text-sm text-cms-text-muted">
              {s.source}
            </span>
            <span
              className="flex min-w-0 items-center gap-2 border-l"
              style={{ borderColor: CHART_INK.axis }}
            >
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
              <span className="text-sm text-cms-text tabular-nums">
                {formatCount(s.visitors)}
              </span>
            </span>
          </li>
        </Tooltip>
      ))}
    </ul>
  );
}
