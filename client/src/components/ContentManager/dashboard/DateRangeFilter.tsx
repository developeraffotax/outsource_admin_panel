import { useState } from "react";
import { Button, DatePicker, Dropdown, Space } from "antd";
import type { MenuProps } from "antd";
import { CloseCircleOutlined, FilterOutlined } from "@ant-design/icons";
import { CALENDAR_PRESETS, type PresetGroup } from "./dateRangePresets";
import type { DateRange } from "./useDashboardData";

const { RangePicker } = DatePicker;

const DEFAULT_LABEL = "Select Filter";

interface Props {
  value: DateRange;
  /** `null` means "no filter": the API then returns the last 12 months. */
  onChange: (range: DateRange) => void;
  groups?: PresetGroup[];
  /** Name of the preset `value` starts on, when the page opens with one applied. */
  initialLabel?: string;
}

/** Date range picker + preset dropdown shared by the Dashboard and Analytics pages. */
export default function DateRangeFilter({
  value,
  onChange,
  groups = CALENDAR_PRESETS,
  initialLabel = DEFAULT_LABEL,
}: Props) {
  const [activeLabel, setActiveLabel] = useState(initialLabel);

  const menu: MenuProps = {
    items: groups.map((g) => ({
      key: g.key,
      type: "group" as const,
      label: g.label,
      children: Object.keys(g.items).map((label) => ({ key: label, label })),
    })),
    onClick: ({ key }) => {
      for (const g of groups) {
        const preset = g.items[key];
        if (preset) {
          onChange(preset());
          setActiveLabel(key);
          return;
        }
      }
    },
  };

  const clearFilters = () => {
    onChange(null);
    setActiveLabel(DEFAULT_LABEL);
  };

  return (
    <Space size="middle" wrap>
      <RangePicker
        value={value}
        onChange={(values) => {
          if (values?.[0] && values?.[1]) {
            onChange([values[0], values[1]]);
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

      {value && (
        <Button danger type="text" icon={<CloseCircleOutlined />} onClick={clearFilters}>
          Clear Filters
        </Button>
      )}
    </Space>
  );
}
