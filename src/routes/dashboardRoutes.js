import express from "express";
import { dashBoardControllerFns } from "../controllers/dashboardController.js";
import { protect } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/roleMiddleware.js";

const router = express.Router();
const {
  getDashboardStats,
  getEmployeeGrowth,
  getDepartmentDistribution,
  getAttendanceTrend,
  getLeaveStats,
} = dashBoardControllerFns;

router.use(protect);
router.get(
  "/stats",
  authorize("superadmin", "hr", "manager"),
  getDashboardStats,
);
router.get(
  "/employee-growth",
  authorize("superadmin", "hr", "manager"),
  getEmployeeGrowth,
);
router.get(
  "/department-distribution",
  authorize("superadmin", "hr", "manager"),
  getDepartmentDistribution,
);
router.get(
  "/attendance-trend",
  authorize("superadmin", "hr", "manager"),
  getAttendanceTrend,
);
router.get(
  "/leave-stats",
  authorize("superadmin", "hr", "manager"),
  getLeaveStats,
);

export default router;
