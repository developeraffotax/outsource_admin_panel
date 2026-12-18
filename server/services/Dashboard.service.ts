// ⚠️ Adjust this import to wherever your existing Order model lives.
 
import Order from "../models/Order.model.js";
import { buildBuckets, getTZ, type DashboardRange } from "../utils/dashboardRange.js";

/**
 * Orders with these statuses are ignored everywhere on the dashboard.
 * Adjust to match the values your Stripe webhook actually writes.
 */
const EXCLUDED_STATUSES = [
  "failed",
  "canceled",
  "cancelled",
  "expired",
  "unpaid",
  "pending",
  "refunded",
];

/** What the customer paid, in pounds (prefers the integer pence field). */
const GROSS_GBP = {
  $ifNull: [
    { $divide: ["$amountTotalPence", 100] },
    { $ifNull: ["$amountTotal", 0] },
  ],
};

const matchFor = (from: Date, to: Date) => ({
  createdAt: { $gte: from, $lte: to },
  status: { $nin: EXCLUDED_STATUSES },
});

const round2 = (n: number) => Math.round(n * 100) / 100;

export function pctChange(current: number, previous: number) {
  if (!previous) return current ? 100 : 0;
  return Math.round(((current - previous) / previous) * 1000) / 10;
}

// ── Charts: orders + sales per day / month ────────────────────────────────
export async function getDashboardSeries(range: DashboardRange) {
  const rows = await Order.aggregate<{ _id: string; count: number; sales: number }>([
    { $match: matchFor(range.start.toDate(), range.end.toDate()) },
    {
      $group: {
        _id: {
          $dateToString: {
            format: range.interval === "daily" ? "%Y-%m-%d" : "%Y-%m",
            date: "$createdAt",
            timezone: getTZ(),
          },
        },
        count: { $sum: 1 },
        sales: { $sum: GROSS_GBP },
      },
    },
  ]);

  const byKey = new Map(rows.map((r) => [r._id, r]));
  const buckets = buildBuckets(range);

  return {
    interval: range.interval,
    categories: buckets.map((b) => b.label),
    count: buckets.map((b) => byKey.get(b.key)?.count ?? 0),
    sales: buckets.map((b) => round2(byKey.get(b.key)?.sales ?? 0)),
  };
}

// ── Stat cards: current period vs previous period ─────────────────────────
async function summarize(from: Date, to: Date) {
  const [row] = await Order.aggregate<{
    orders: number;
    sales: number;
    customers: string[];
  }>([
    { $match: matchFor(from, to) },
    {
      $group: {
        _id: null,
        orders: { $sum: 1 },
        sales: { $sum: GROSS_GBP },
        customers: { $addToSet: { $toLower: { $ifNull: ["$customerEmail", ""] } } },
      },
    },
  ]);

  const orders = row?.orders ?? 0;
  const sales = row?.sales ?? 0;
  return {
    orders,
    sales,
    customers: (row?.customers ?? []).filter(Boolean).length,
    avgOrderValue: orders ? sales / orders : 0,
  };
}

export async function getDashboardStats(range: DashboardRange) {
  const [cur, prev] = await Promise.all([
    summarize(range.start.toDate(), range.end.toDate()),
    summarize(range.prev.start.toDate(), range.prev.end.toDate()),
  ]);

  return {
    totalOrders: cur.orders,
    ordersPercentChange: pctChange(cur.orders, prev.orders),
    totalSales: round2(cur.sales),
    salesPercentChange: pctChange(cur.sales, prev.sales),
    avgOrderValue: round2(cur.avgOrderValue),
    avgOrderValuePercentChange: pctChange(cur.avgOrderValue, prev.avgOrderValue),
    totalCustomers: cur.customers,
    customersPercentChange: pctChange(cur.customers, prev.customers),
  };
}

// ── Top services by revenue ───────────────────────────────────────────────
export async function getDashboardServices(range: DashboardRange) {
  const rows = await Order.aggregate<{ _id: string; count: number; sales: number }>([
    { $match: matchFor(range.start.toDate(), range.end.toDate()) },
    {
      $group: {
        _id: { $ifNull: ["$serviceName", "Unknown"] },
        count: { $sum: 1 },
        sales: { $sum: GROSS_GBP },
      },
    },
    { $sort: { sales: -1 } },
    { $limit: 10 },
  ]);

  return {
    categories: rows.map((r) => r._id),
    sales: rows.map((r) => round2(r.sales)),
    count: rows.map((r) => r.count),
  };
}