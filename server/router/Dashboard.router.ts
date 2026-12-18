import express from "express";

import AuthMiddleware from "../middleware/Auth.middleware.js";
import RequireAdminMiddleware from "../middleware/RequireAdmin.middleware.js";

import {
  getDashboardOrdersCountController,
  getDashboardSalesController,
  getDashboardServicesController,
  getDashboardStatsController,
} from "../controller/Dashboard.controller.js";

const router = express.Router();

router.get("/orders/stats", AuthMiddleware, RequireAdminMiddleware, getDashboardStatsController);

router.get("/orders/sales", AuthMiddleware, RequireAdminMiddleware, getDashboardSalesController);
router.get("/orders/count", AuthMiddleware, RequireAdminMiddleware, getDashboardOrdersCountController);

// router.get("/orders/services", AuthMiddleware, RequireAdminMiddleware, getDashboardServicesController);


export default router;
