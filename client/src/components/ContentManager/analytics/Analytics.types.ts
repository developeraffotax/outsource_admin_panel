// Shape of GET /api/analytics/overview (server/services/Analytics.service.ts).

export type AnalyticsInterval = "daily" | "monthly";

export interface AnalyticsStats {
  visitors: number;
  visitorsPercentChange: number;
  pageViews: number;
  pageViewsPercentChange: number;
  quoteRequests: number;
  quoteRequestsPercentChange: number;
  /** Contact-form messages plus call bookings. */
  otherEnquiries: number;
  otherEnquiriesPercentChange: number;
  contactMessages: number;
  callBookings: number;
}

export interface AnalyticsSeries {
  categories: string[];
  visitors: number[];
  pageViews: number[];
  quoteRequests: number[];
}

export interface SourceRow {
  source: string;
  medium: string;
  visitors: number;
  pageViews: number;
  quoteRequests: number;
  otherEnquiries: number;
}

export interface PageRow {
  path: string;
  pageViews: number;
  visitors: number;
}

export interface AnalyticsOverview {
  interval: AnalyticsInterval;
  stats: AnalyticsStats;
  series: AnalyticsSeries;
  sources: SourceRow[];
  pages: PageRow[];
}
