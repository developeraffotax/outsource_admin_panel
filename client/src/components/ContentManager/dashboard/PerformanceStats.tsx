import type { ReactNode } from "react";
import {
  BarChartOutlined,
  PoundOutlined,
  ShoppingCartOutlined,
  TeamOutlined,
} from "@ant-design/icons";
import ChangeLabel from "./ChangeLabel";
import StatCard from "./StatCard";
import { useDashboardData, type DateRange } from "./useDashboardData";
import { formatGBP } from "../../../utils/format";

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

interface Card {
  title: string;
  value: string;
  change: number;
  icon: ReactNode;
  iconBg: string;
}

export default function PerformanceStats({ dateRange }: { dateRange: DateRange }) {
  const { data, loading, error } = useDashboardData<Stats>(
    "/api/dashboard/orders/stats",
    dateRange,
  );

  const cards: Card[] = [
    {
      title: "Total Sales",
      value: data ? formatGBP(data.totalSales) : "—",
      change: data?.salesPercentChange ?? 0,
      icon: <PoundOutlined />,
      iconBg: "bg-orange-500",
    },
    {
      title: "Total Orders",
      value: data ? String(data.totalOrders) : "—",
      change: data?.ordersPercentChange ?? 0,
      icon: <ShoppingCartOutlined />,
      iconBg: "bg-slate-700",
    },
    {
      title: "Avg. Order Value",
      value: data ? formatGBP(data.avgOrderValue) : "—",
      change: data?.avgOrderValuePercentChange ?? 0,
      icon: <BarChartOutlined />,
      iconBg: "bg-teal-600",
    },
    {
      title: "Customers",
      value: data ? String(data.totalCustomers) : "—",
      change: data?.customersPercentChange ?? 0,
      icon: <TeamOutlined />,
      iconBg: "bg-sky-600",
    },
  ];

  return (
    <div>
      {error && <p className="mb-2 text-sm text-red-600">{error}</p>}
      <div
        className={`grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4 transition-opacity ${
          loading ? "opacity-60" : ""
        }`}
      >
        {cards.map((c) => (
          <StatCard key={c.title} title={c.title} value={c.value} icon={c.icon} iconBg={c.iconBg}>
            {data && <ChangeLabel percent={c.change} dateRange={dateRange} />}
          </StatCard>
        ))}
      </div>
    </div>
  );
}
