import { formatGBP } from "../../../utils/format";
import type { IconName } from "../../ui/Icon";
import ChangeLabel from "./ChangeLabel";
import LoadError from "./LoadError";
import StatCard from "./StatCard";
import { useDashboardData, type DateRange } from "./useDashboardData";

interface Stats {
  totalOrders: number;
  ordersPercentChange: number;
  totalSales: number;
  salesPercentChange: number;
  avgOrderValue: number;
  avgOrderValuePercentChange: number;
  totalCustomers: number;
  customersPercentChange: number;
}

interface Tile {
  title: string;
  icon: IconName;
  value: (stats: Stats) => string;
  change: (stats: Stats) => number;
}

const wholeNumber = (value: number) => value.toLocaleString("en-GB");

const TILES: Tile[] = [
  {
    title: "Total sales",
    icon: "pound",
    value: (s) => formatGBP(s.totalSales),
    change: (s) => s.salesPercentChange,
  },
  {
    title: "Orders",
    icon: "orders",
    value: (s) => wholeNumber(s.totalOrders),
    change: (s) => s.ordersPercentChange,
  },
  {
    title: "Average order value",
    icon: "analytics",
    value: (s) => formatGBP(s.avgOrderValue),
    change: (s) => s.avgOrderValuePercentChange,
  },
  {
    title: "Customers",
    icon: "users",
    value: (s) => wholeNumber(s.totalCustomers),
    change: (s) => s.customersPercentChange,
  },
];

export default function PerformanceStats({ dateRange }: { dateRange: DateRange }) {
  const { data, loading, error, retry } = useDashboardData<Stats>(
    "/api/dashboard/orders/stats",
    dateRange,
  );

  if (error && !data) {
    return <LoadError message={error} onRetry={retry} />;
  }

  return (
    <div className="space-y-3">
      {error && <LoadError message={error} onRetry={retry} />}
      {/* While a new period loads, the previous numbers stay on screen, dimmed. */}
      <div
        className={`grid grid-cols-1 gap-4 transition-opacity sm:grid-cols-2 xl:grid-cols-4 ${
          data && loading ? "opacity-60" : ""
        }`}
        aria-busy={loading}
      >
        {TILES.map((tile) => (
          <StatCard
            key={tile.title}
            title={tile.title}
            icon={tile.icon}
            value={data ? tile.value(data) : undefined}
          >
            {data && (
              <ChangeLabel percent={tile.change(data)} dateRange={dateRange} />
            )}
          </StatCard>
        ))}
      </div>
    </div>
  );
}
