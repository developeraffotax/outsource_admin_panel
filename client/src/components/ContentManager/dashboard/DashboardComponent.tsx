import { useState, type ReactNode } from "react";
import { Button, Card, DatePicker, Dropdown, Flex, Segmented, Space, Tabs } from "antd";
import type { MenuProps, TabsProps } from "antd";
import {
 
  AreaChartOutlined,
  BarChartOutlined,
  CloseCircleOutlined,
  FilterOutlined,
  LineChartOutlined,
  PoundOutlined,
  ShoppingCartOutlined,
} from "@ant-design/icons";
import dayjs, { type Dayjs } from "dayjs";
import quarterOfYear from "dayjs/plugin/quarterOfYear";
import PerformanceStats from "./PerformanceStats";
import { CountChart, SalesChart, type ChartType } from "./charts/SeriesChart";
 
import type { DateRange } from "./useDashboardData";

dayjs.extend(quarterOfYear);

const { RangePicker } = DatePicker;

const DEFAULT_LABEL = "Select Filter";

// UK financial year runs 6 April – 5 April.
const financialYearStart = (d: Dayjs) => {
  const startedThisYear = d.month() > 3 || (d.month() === 3 && d.date() >= 6);
  return dayjs(`${startedThisYear ? d.year() : d.year() - 1}-04-06`);
};
const financialYear = (start: Dayjs): [Dayjs, Dayjs] => [
  start,
  start.add(1, "year").subtract(1, "day").endOf("day"),
];

// Presets are functions so "This Month" is always relative to when it's clicked.
const FILTER_GROUPS: {
  key: string;
  label: string;
  items: Record<string, () => [Dayjs, Dayjs]>;
}[] = [
  {
    key: "grp-monthly",
    label: "📆 Monthly Filters",
    items: {
      "This Month": () => [dayjs().startOf("month"), dayjs().endOf("month")],
      "Last Month": () => {
        const m = dayjs().subtract(1, "month");
        return [m.startOf("month"), m.endOf("month")];
      },
    },
  },
  {
    key: "grp-quarterly",
    label: "📉 Quarterly Filters",
    items: {
      "This Quarter": () => [dayjs().startOf("quarter"), dayjs().endOf("quarter")],
      "Last Quarter": () => {
        const q = dayjs().subtract(1, "quarter");
        return [q.startOf("quarter"), q.endOf("quarter")];
      },
    },
  },
  {
    key: "grp-yearly",
    label: "📅 Yearly Filters",
    items: {
      "This Year": () => [dayjs().startOf("year"), dayjs().endOf("year")],
      "Last Year": () => {
        const y = dayjs().subtract(1, "year");
        return [y.startOf("year"), y.endOf("year")];
      },
      "This Financial Year": () => financialYear(financialYearStart(dayjs())),
      "Last Financial Year": () =>
        financialYear(financialYearStart(dayjs()).subtract(1, "year")),
    },
  },
];

const ChartCard = ({ children }: { children: ReactNode }) => (
  <Card variant="borderless" styles={{ body: { padding: 4, minHeight: 400 } }}>
    {children}
  </Card>
);

export default function DashboardComponent() {
  const [activeLabel, setActiveLabel] = useState(DEFAULT_LABEL);
  const [chartType, setChartType] = useState<ChartType>("bar");
  const [dateRange, setDateRange] = useState<DateRange>(null);

  const menu: MenuProps = {
    items: FILTER_GROUPS.map((g) => ({
      key: g.key,
      type: "group" as const,
      label: g.label,
      children: Object.keys(g.items).map((label) => ({ key: label, label })),
    })),
    onClick: ({ key }) => {
      for (const g of FILTER_GROUPS) {
        const preset = g.items[key];
        if (preset) {
          setDateRange(preset());
          setActiveLabel(key);
          return;
        }
      }
    },
  };

  const clearFilters = () => {
    setDateRange(null);
    setActiveLabel(DEFAULT_LABEL);
  };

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
        <Space size="middle" wrap>
          <RangePicker
            value={dateRange}
            onChange={(values) => {
              if (values?.[0] && values?.[1]) {
                setDateRange([values[0], values[1]]);
                setActiveLabel("Custom Range");
              }
            }}
            format="DD MMM YYYY"
            allowClear={false}
            style={{ minWidth: 260 }}
          />

          <Dropdown menu={menu} placement="bottomLeft" arrow>
            <Button icon={<FilterOutlined />}>{activeLabel}</Button>
          </Dropdown>

          {dateRange && (
            <Button danger type="text" icon={<CloseCircleOutlined />} onClick={clearFilters}>
              Clear Filters
            </Button>
          )}
        </Space>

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
