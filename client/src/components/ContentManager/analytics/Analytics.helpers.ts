// One colour per measure, used wherever that measure is drawn on the page.
export const SERIES_COLORS = {
  visitors: "#257de0",
  pageViews: "#f47230",
  quoteRequests: "#00b894",
} as const;

// Chart chrome: quiet greys so the data is the only loud thing.
export const CHART_INK = {
  grid: "#e7e7e7",
  axis: "#c2c2c2",
  label: "#666666",
  surface: "#ffffff",
} as const;

const whole = new Intl.NumberFormat("en-GB", { maximumFractionDigits: 0 });
const compact = new Intl.NumberFormat("en-GB", {
  notation: "compact",
  maximumFractionDigits: 1,
});

export const formatCount = (value: number) => whole.format(value);

/** Axis ticks: written in full below 10,000, compact (12K) once the axis reaches it. */
export const axisFormatter = (axisMax: number) => (value: number) =>
  axisMax >= 10_000 ? compact.format(value) : whole.format(value);

/** A 0-based axis whose ticks all land on whole numbers. */
export function integerScale(peak: number): { max: number; tickAmount: number } {
  if (peak <= 0) return { max: 4, tickAmount: 4 };

  // Aim for about five steps, rounded up to a 1/2/5 multiple.
  const rough = peak / 5;
  const magnitude = 10 ** Math.floor(Math.log10(rough));
  const nice = [1, 2, 5, 10].map((m) => m * magnitude).find((s) => s >= rough) ?? rough;
  const step = Math.max(1, nice);
  const max = Math.ceil(peak / step) * step;

  return { max, tickAmount: max / step };
}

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
