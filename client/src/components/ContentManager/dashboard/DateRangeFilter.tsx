import { useId, useState, useSyncExternalStore } from "react";
import { DatePicker } from "antd";
import dayjs from "dayjs";
import { Icon } from "../../ui/Icon";
import { CALENDAR_PRESETS, type PresetGroup } from "./dateRangePresets";
import type { DateRange } from "./useDashboardData";

const { RangePicker } = DatePicker;

// Values of the two <option>s that are not presets.
const DEFAULT_KEY = "__default";
const CUSTOM_KEY = "__custom";

// Below this width the sidebar is a drawer, and antd's two-month calendar
// (about 670px wide) no longer fits on the screen.
const SMALL_SCREEN = "(max-width: 767px)";
// What <input type="date"> reads and writes.
const DATE_INPUT_FORMAT = "YYYY-MM-DD";

const subscribeToScreenSize = (onChange: () => void) => {
  const query = window.matchMedia(SMALL_SCREEN);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};

const isSmallScreen = () => window.matchMedia(SMALL_SCREEN).matches;

interface Props {
  value: DateRange;
  /** `null` means "no filter": the API then returns the last 12 months. */
  onChange: (range: DateRange) => void;
  groups?: PresetGroup[];
  /** Name of the preset `value` starts on, when the page opens with one applied. */
  initialPreset?: string;
}

/**
 * The date filter shared by the Dashboard and Analytics pages: a list of
 * ready-made periods, plus a calendar for picking exact dates.
 */
export default function DateRangeFilter({
  value,
  onChange,
  groups = CALENDAR_PRESETS,
  initialPreset = DEFAULT_KEY,
}: Props) {
  const selectId = useId();
  const [activeKey, setActiveKey] = useState(initialPreset);
  const smallScreen = useSyncExternalStore(subscribeToScreenSize, isSmallScreen);

  const choosePreset = (key: string) => {
    if (key === DEFAULT_KEY) {
      onChange(null);
      setActiveKey(key);
      return;
    }
    for (const group of groups) {
      const preset = group.items[key];
      if (preset) {
        onChange(preset());
        setActiveKey(key);
        return;
      }
    }
  };

  const chooseCustom = (range: NonNullable<DateRange>) => {
    onChange(range);
    setActiveKey(CUSTOM_KEY);
  };

  return (
    <div className="flex flex-wrap items-end gap-2">
      <label htmlFor={selectId} className="sr-only">
        Period
      </label>
      <div className="cms-input-affix w-full sm:w-auto">
        <span className="cms-input-prefix" aria-hidden="true">
          <Icon name="calendar" size={16} />
        </span>
        <select
          id={selectId}
          className="cms-input"
          value={activeKey}
          onChange={(event) => choosePreset(event.target.value)}
        >
          <option value={DEFAULT_KEY}>Last 12 months</option>
          {groups.map((group) => (
            <optgroup key={group.key} label={group.label}>
              {Object.keys(group.items).map((label) => (
                <option key={label} value={label}>
                  {label}
                </option>
              ))}
            </optgroup>
          ))}
          {activeKey === CUSTOM_KEY && (
            <option value={CUSTOM_KEY}>Custom dates</option>
          )}
        </select>
      </div>

      {smallScreen ? (
        <NativeDateRange value={value} onChange={chooseCustom} />
      ) : (
        <RangePicker
          value={value}
          onChange={(values) => {
            if (values?.[0] && values?.[1]) {
              chooseCustom([values[0], values[1]]);
            }
          }}
          format="DD MMM YYYY"
          allowClear={false}
          placeholder={["Start date", "End date"]}
          aria-label="Custom dates"
          className="w-72"
        />
      )}
    </div>
  );
}

/**
 * Small screens: two date fields that open the phone's own date picker.
 * Choosing a date that would put "From" after "To" moves the other one along,
 * so the range is always valid.
 */
function NativeDateRange({
  value,
  onChange,
}: {
  value: DateRange;
  onChange: (range: NonNullable<DateRange>) => void;
}) {
  const fromId = useId();
  const toId = useId();
  const [from, to] = value ?? [null, null];

  const pick = (which: "from" | "to", text: string) => {
    const picked = dayjs(text);
    // Clearing the field is ignored: the page always shows some period.
    if (!text || !picked.isValid()) return;

    if (which === "from") {
      onChange([picked, to && !to.isBefore(picked, "day") ? to : picked]);
    } else {
      onChange([from && !from.isAfter(picked, "day") ? from : picked, picked]);
    }
  };

  const fields = [
    { which: "from", id: fromId, label: "From", date: from },
    { which: "to", id: toId, label: "To", date: to },
  ] as const;

  return (
    <div className="grid w-full grid-cols-2 gap-2 sm:w-auto">
      {fields.map(({ which, id, label, date }) => (
        <div key={which}>
          <label htmlFor={id} className="mb-1 block text-xs font-medium text-cms-text-muted">
            {label}
          </label>
          <input
            id={id}
            type="date"
            className="cms-input min-w-0"
            value={date ? date.format(DATE_INPUT_FORMAT) : ""}
            onChange={(event) => pick(which, event.target.value)}
          />
        </div>
      ))}
    </div>
  );
}
