import express from "express";

import AuthMiddleware from "../middleware/Auth.middleware.js";
import RequireAdminMiddleware from "../middleware/RequireAdmin.middleware.js";
import { getAnalyticsOverviewController } from "../controller/Analytics.controller.js";

const router = express.Router();

router.get(
  "/overview",
  AuthMiddleware,
  RequireAdminMiddleware,
  getAnalyticsOverviewController,
);

export default router;
