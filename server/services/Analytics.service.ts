import type { PipelineStage } from "mongoose";
import AnalyticsEvent from "../models/AnalyticsEvent.model.js";
import { pctChange } from "./Dashboard.service.js";
import { buildBuckets, getTZ, type DashboardRange } from "../utils/dashboardRange.js";

const MAX_SOURCES = 50;
const MAX_PAGES = 10;

const inRange = (from: Date, to: Date): PipelineStage.Match => ({
  $match: { createdAt: { $gte: from, $lte: to } },
});

const isPageView = { $eq: ["$type", "pageview"] };
const isQuote = { $and: [{ $eq: ["$type", "lead"] }, { $eq: ["$form", "quote"] }] };
const isContact = { $and: [{ $eq: ["$type", "lead"] }, { $eq: ["$form", "contact"] }] };
const isMeeting = { $and: [{ $eq: ["$type", "lead"] }, { $eq: ["$form", "meeting"] }] };

const countIf = (condition: unknown) => ({ $sum: { $cond: [condition, 1, 0] } });

/**
 * Counts per visitor first, then per group. Unique visitors then fall out as
 * "visitors with at least one page view", with no large $addToSet arrays.
 */
const perVisitor = (groupBy: Record<string, unknown>): PipelineStage[] => [
  {
    $group: {
      _id: { ...groupBy, visitorId: "$visitorId" },
      pageViews: countIf(isPageView),
      quoteRequests: countIf(isQuote),
      contactMessages: countIf(isContact),
      callBookings: countIf(isMeeting),
    },
  },
];

const rollUp = (groupId: unknown): PipelineStage.Group => ({
  $group: {
    _id: groupId,
    visitors: { $sum: { $cond: [{ $gt: ["$pageViews", 0] }, 1, 0] } },
    pageViews: { $sum: "$pageViews" },
    quoteRequests: { $sum: "$quoteRequests" },
    contactMessages: { $sum: "$contactMessages" },
    callBookings: { $sum: "$callBookings" },
  },
});

type Totals = {
  visitors: number;
  pageViews: number;
  quoteRequests: number;
  contactMessages: number;
  callBookings: number;
};

const EMPTY_TOTALS: Totals = {
  visitors: 0,
  pageViews: 0,
  quoteRequests: 0,
  contactMessages: 0,
  callBookings: 0,
};

async function getTotals(from: Date, to: Date): Promise<Totals> {
  const [row] = await AnalyticsEvent.aggregate<Totals>([
    inRange(from, to),
    ...perVisitor({}),
    rollUp(null),
  ]);
  return row ?? EMPTY_TOTALS;
}

async function getSeries(range: DashboardRange) {
  const rows = await AnalyticsEvent.aggregate<Totals & { _id: string }>([
    inRange(range.start.toDate(), range.end.toDate()),
    ...perVisitor({
      bucket: {
        $dateToString: {
          format: range.interval === "daily" ? "%Y-%m-%d" : "%Y-%m",
          date: "$createdAt",
          timezone: getTZ(),
        },
      },
    }),
    rollUp("$_id.bucket"),
  ]);

  const byKey = new Map(rows.map((r) => [r._id, r]));
  const buckets = buildBuckets(range);
  const pick = (field: keyof Totals) => buckets.map((b) => byKey.get(b.key)?.[field] ?? 0);

  return {
    categories: buckets.map((b) => b.label),
    visitors: pick("visitors"),
    pageViews: pick("pageViews"),
    quoteRequests: pick("quoteRequests"),
  };
}

async function getSources(range: DashboardRange) {
  const rows = await AnalyticsEvent.aggregate<
    Totals & { _id: { source: string; medium: string } }
  >([
    inRange(range.start.toDate(), range.end.toDate()),
    ...perVisitor({
      source: { $ifNull: ["$source", "Direct"] },
      medium: { $ifNull: ["$medium", "direct"] },
    }),
    rollUp({ source: "$_id.source", medium: "$_id.medium" }),
    { $sort: { visitors: -1, pageViews: -1, "_id.source": 1 } },
    { $limit: MAX_SOURCES },
  ]);

  return rows.map((r) => ({
    source: r._id.source,
    medium: r._id.medium,
    visitors: r.visitors,
    pageViews: r.pageViews,
    quoteRequests: r.quoteRequests,
    otherEnquiries: r.contactMessages + r.callBookings,
  }));
}

async function getTopPages(range: DashboardRange) {
  const rows = await AnalyticsEvent.aggregate<Totals & { _id: string }>([
    {
      $match: {
        createdAt: { $gte: range.start.toDate(), $lte: range.end.toDate() },
        type: "pageview",
      },
    },
    ...perVisitor({ path: { $ifNull: ["$path", "/"] } }),
    rollUp("$_id.path"),
    { $sort: { pageViews: -1, _id: 1 } },
    { $limit: MAX_PAGES },
  ]);

  return rows.map((r) => ({ path: r._id, pageViews: r.pageViews, visitors: r.visitors }));
}

export async function getAnalyticsOverview(range: DashboardRange) {
  const [current, previous, series, sources, pages] = await Promise.all([
    getTotals(range.start.toDate(), range.end.toDate()),
    getTotals(range.prev.start.toDate(), range.prev.end.toDate()),
    getSeries(range),
    getSources(range),
    getTopPages(range),
  ]);

  const otherEnquiries = current.contactMessages + current.callBookings;
  const previousOtherEnquiries = previous.contactMessages + previous.callBookings;

  return {
    interval: range.interval,
    stats: {
      visitors: current.visitors,
      visitorsPercentChange: pctChange(current.visitors, previous.visitors),
      pageViews: current.pageViews,
      pageViewsPercentChange: pctChange(current.pageViews, previous.pageViews),
      quoteRequests: current.quoteRequests,
      quoteRequestsPercentChange: pctChange(current.quoteRequests, previous.quoteRequests),
      otherEnquiries,
      otherEnquiriesPercentChange: pctChange(otherEnquiries, previousOtherEnquiries),
      contactMessages: current.contactMessages,
      callBookings: current.callBookings,
    },
    series,
    sources,
    pages,
  };
}
