// One colour per measure, used wherever that measure is drawn on the page.
export const SERIES_COLORS = {
  visitors: "#257de0",
  pageViews: "#f47230",
  quoteRequests: "#00b894",
} as const;

const whole = new Intl.NumberFormat("en-GB", { maximumFractionDigits: 0 });
const compact = new Intl.NumberFormat("en-GB", {
  notation: "compact",
  maximumFractionDigits: 1,
});

export const formatCount = (value: number) => whole.format(value);

/** Axis ticks: written in full below 10,000, compact (12K) once the axis reaches it. */
export const formatAxisCount = (value: number, axisMax: number) =>
  axisMax >= 10_000 ? compact.format(value) : whole.format(value);

/** "1 visitor", "1,204 visitors". */
export const plural = (n: number, one: string, many: string) =>
  `${formatCount(n)} ${n === 1 ? one : many}`;

const CHANNEL_LABELS: Record<string, string> = {
  search: "Search",
  social: "Social",
  paid: "Paid ads",
  email: "Email",
  ai: "AI assistant",
  referral: "Referral",
  campaign: "Campaign",
  direct: "Direct",
};

export const channelLabel = (medium: string) => CHANNEL_LABELS[medium] ?? medium;

export const pageLabel = (path: string) => (path === "/" ? "/ (Home)" : path);
