import type { Request, Response } from "express";
import { getAnalyticsOverview } from "../services/Analytics.service.js";
import { catchAsync } from "../utils/catch-async.js";
import { resolveRange } from "../utils/dashboardRange.js";

/** GET /api/analytics/overview?start=YYYY-MM-DD&end=YYYY-MM-DD (same range rules as the dashboard). */
const getAnalyticsOverviewController = catchAsync(async (
  req: Request,
  res: Response,
): Promise<void> => {
  const overview = await getAnalyticsOverview(resolveRange(req.query));

  res.status(200).json(overview);
});

export { getAnalyticsOverviewController };
