import type { Request, Response } from "express";
import { resolveRange } from "../utils/dashboardRange.js";
import {
  getDashboardSeries,
  getDashboardServices,
  getDashboardStats,
} from "../services/Dashboard.service.js";

export const getDashboardStatsController = async (req: Request, res: Response) => {
  try {
    const stats = await getDashboardStats(resolveRange(req.query));
    res.status(200).json(stats);
  } catch (error) {
    console.error("getDashboardStatsController:", error);
    res.status(500).json({ message: "Failed to load dashboard stats" });
  }
};

export const getDashboardSalesController = async (req: Request, res: Response) => {
  try {
    const { categories, sales, interval } = await getDashboardSeries(
      resolveRange(req.query),
    );
    res.status(200).json({ categories, sales, interval });
  } catch (error) {
    console.error("getDashboardSalesController:", error);
    res.status(500).json({ message: "Failed to load sales chart" });
  }
};

export const getDashboardOrdersCountController = async (req: Request, res: Response) => {
  try {
    const { categories, count, interval } = await getDashboardSeries(
      resolveRange(req.query),
    );
    res.status(200).json({ categories, count, interval });
  } catch (error) {
    console.error("getDashboardOrdersCountController:", error);
    res.status(500).json({ message: "Failed to load orders chart" });
  }
};

export const getDashboardServicesController = async (req: Request, res: Response) => {
  try {
    const data = await getDashboardServices(resolveRange(req.query));
    res.status(200).json(data);
  } catch (error) {
    console.error("getDashboardServicesController:", error);
    res.status(500).json({ message: "Failed to load service breakdown" });
  }
};