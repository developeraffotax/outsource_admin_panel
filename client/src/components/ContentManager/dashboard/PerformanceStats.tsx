import type { ReactNode } from "react";
import {
  BarChartOutlined,
  PoundOutlined,
  ShoppingCartOutlined,
  TeamOutlined,
} from "@ant-design/icons";
 import ChangeLabel from "./ChangeLabel";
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
          <div
            key={c.title}
            className="flex items-center justify-between rounded-xl border border-gray-200 bg-gray-50 p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
          >
            <div>
              <p className="text-sm text-gray-500">{c.title}</p>
              <h3 className="text-2xl font-bold text-gray-800">{c.value}</h3>
              {data && <ChangeLabel percent={c.change} dateRange={dateRange} />}
            </div>
            <div
              className={`rounded-full p-3 text-white ${c.iconBg}`}
              style={{ fontSize: 20, lineHeight: 1 }}
            >
              {c.icon}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
