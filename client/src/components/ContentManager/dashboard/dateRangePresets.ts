import dayjs, { type Dayjs } from "dayjs";
import quarterOfYear from "dayjs/plugin/quarterOfYear";

dayjs.extend(quarterOfYear);

/** A named group of presets. Presets are functions so "This month" is always relative to when it's picked. */
export interface PresetGroup {
  key: string;
  label: string;
  items: Record<string, () => [Dayjs, Dayjs]>;
}

// UK financial year runs 6 April – 5 April.
const financialYearStart = (d: Dayjs) => {
  const startedThisYear = d.month() > 3 || (d.month() === 3 && d.date() >= 6);
  return dayjs(`${startedThisYear ? d.year() : d.year() - 1}-04-06`);
};
const financialYear = (start: Dayjs): [Dayjs, Dayjs] => [
  start,
  start.add(1, "year").subtract(1, "day").endOf("day"),
];

const lastDays = (days: number) => (): [Dayjs, Dayjs] => [
  dayjs().subtract(days - 1, "day").startOf("day"),
  dayjs().endOf("day"),
];

export const RECENT_PRESETS: PresetGroup = {
  key: "grp-recent",
  label: "Recent",
  items: {
    Today: lastDays(1),
    "Last 7 days": lastDays(7),
    "Last 30 days": lastDays(30),
    "Last 90 days": lastDays(90),
  },
};

export const CALENDAR_PRESETS: PresetGroup[] = [
  {
    key: "grp-monthly",
    label: "Months",
    items: {
      "This month": () => [dayjs().startOf("month"), dayjs().endOf("month")],
      "Last month": () => {
        const m = dayjs().subtract(1, "month");
        return [m.startOf("month"), m.endOf("month")];
      },
    },
  },
  {
    key: "grp-quarterly",
    label: "Quarters",
    items: {
      "This quarter": () => [dayjs().startOf("quarter"), dayjs().endOf("quarter")],
      "Last quarter": () => {
        const q = dayjs().subtract(1, "quarter");
        return [q.startOf("quarter"), q.endOf("quarter")];
      },
    },
  },
  {
    key: "grp-yearly",
    label: "Years",
    items: {
      "This year": () => [dayjs().startOf("year"), dayjs().endOf("year")],
      "Last year": () => {
        const y = dayjs().subtract(1, "year");
        return [y.startOf("year"), y.endOf("year")];
      },
      "This financial year": () => financialYear(financialYearStart(dayjs())),
      "Last financial year": () =>
        financialYear(financialYearStart(dayjs()).subtract(1, "year")),
    },
  },
];
