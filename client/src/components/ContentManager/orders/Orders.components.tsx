import { Icon } from "../../ui/Icon";
import StatCard from "../dashboard/StatCard";
import { formatAmount, formatStatusLabel, getStatusBadgeClass } from "./Orders.utils";
import type { OrderStats, SortBy, SortDirection } from "./Orders.types";

// ── Status badge ──────────────────────────────────────────────────────────

export const StatusBadge = ({ status }: { status: string }) => (
  <span className={`cms-badge ${getStatusBadgeClass(status)}`}>
    {formatStatusLabel(status)}
  </span>
);

// ── Sortable column header ────────────────────────────────────────────────

type SortHeaderProps = {
  column: SortBy;
  label: string;
  sortBy: SortBy;
  sortDirection: SortDirection;
  onSort: (column: SortBy) => void;
  className?: string;
};

export const SortHeader = ({
  column,
  label,
  sortBy,
  sortDirection,
  onSort,
  className,
}: SortHeaderProps) => {
  const active = sortBy === column;

  return (
    <th
      scope="col"
      className={className}
      aria-sort={
        active ? (sortDirection === "asc" ? "ascending" : "descending") : "none"
      }
    >
      <button
        type="button"
        className="-mx-1 inline-flex items-center gap-1 rounded-sm border-0 bg-transparent px-1 font-semibold tracking-[inherit] text-inherit uppercase hover:text-cms-text"
        onClick={() => onSort(column)}
        title={`Sort by ${label.toLowerCase()}`}
      >
        {label}
        <Icon
          name={active && sortDirection === "asc" ? "arrow-up" : "arrow-down"}
          size={12}
          strokeWidth={2.5}
          className={active ? "text-cms-primary" : "opacity-30"}
        />
      </button>
    </th>
  );
};

// ── Stats row ─────────────────────────────────────────────────────────────

type StatsBarProps = {
  stats: OrderStats;
  totalOrders: number;
};

export const StatsBar = ({ stats, totalOrders }: StatsBarProps) => (
  <div className="cms-stat-grid mb-5 grid-cols-2 xl:grid-cols-4">
    <StatCard
      title="All orders"
      value={totalOrders.toLocaleString("en-GB")}
      icon="orders"
    />
    <StatCard
      title="Paid"
      value={stats.paidCount.toLocaleString("en-GB")}
      icon="check-circle"
    />
    <StatCard
      title="Revenue"
      value={formatAmount(stats.revenue, stats.topCurrency ?? "GBP")}
      icon="pound"
    >
      <p className="m-0 text-xs text-cms-text-subtle">From paid orders</p>
    </StatCard>
    <StatCard
      title="Failed or cancelled"
      value={stats.issueCount.toLocaleString("en-GB")}
      icon="alert"
    />
  </div>
);

// ── Table skeleton ────────────────────────────────────────────────────────

const SKELETON_ROW_COUNT = 6;

export const TableSkeleton = () => (
  <div className="space-y-3 p-5" aria-hidden="true">
    {Array.from({ length: SKELETON_ROW_COUNT }).map((_, i) => (
      <div key={i} className="cms-skeleton h-10" />
    ))}
  </div>
);
