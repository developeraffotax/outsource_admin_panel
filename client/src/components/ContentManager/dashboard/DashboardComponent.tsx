import { useState, type ReactNode } from "react";
import { Card, Flex, Segmented, Tabs } from "antd";
import type { TabsProps } from "antd";
import {
  AreaChartOutlined,
  BarChartOutlined,
  LineChartOutlined,
  PoundOutlined,
  ShoppingCartOutlined,
} from "@ant-design/icons";
import DateRangeFilter from "./DateRangeFilter";
import PerformanceStats from "./PerformanceStats";
import { CountChart, SalesChart, type ChartType } from "./charts/SeriesChart";
import type { DateRange } from "./useDashboardData";

const ChartCard = ({ children }: { children: ReactNode }) => (
  <Card variant="borderless" styles={{ body: { padding: 4, minHeight: 400 } }}>
    {children}
  </Card>
);

export default function DashboardComponent() {
  const [chartType, setChartType] = useState<ChartType>("bar");
  const [dateRange, setDateRange] = useState<DateRange>(null);

  const tabItems: TabsProps["items"] = [
    {
      key: "sales",
      label: (
        <span>
          <PoundOutlined /> Gross Sales
        </span>
      ),
      children: (
        <ChartCard>
          <SalesChart dateRange={dateRange} type={chartType} />
        </ChartCard>
      ),
    },
    {
      key: "orders",
      label: (
        <span>
          <ShoppingCartOutlined /> Orders Volume
        </span>
      ),
      children: (
        <ChartCard>
          <CountChart dateRange={dateRange} type={chartType} />
        </ChartCard>
      ),
    },
  ];

  return (
    <Flex vertical gap="middle" style={{ width: "100%" }}>
      {/* Filters */}
      <Flex justify="space-between" align="center" wrap="wrap" gap="middle" style={{ paddingBottom: 4 }}>
        <DateRangeFilter value={dateRange} onChange={setDateRange} />

        {/* Applies to the Gross Sales and Orders Volume tabs */}
        <Segmented<ChartType>
          value={chartType}
          onChange={setChartType}
          options={[
            { label: "Bar View", value: "bar", icon: <BarChartOutlined /> },
            { label: "Area View", value: "area", icon: <AreaChartOutlined /> },
            { label: "Line View", value: "line", icon: <LineChartOutlined /> },
          ]}
        />
      </Flex>

      <PerformanceStats dateRange={dateRange} />

      <Card variant="borderless" styles={{ body: { padding: 0 } }}>
        <Tabs defaultActiveKey="sales" items={tabItems} size="large" type="card" tabBarGutter={6} style={{ marginTop: 4 }} />
      </Card>
    </Flex>
  );
}
