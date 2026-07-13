import express from "express";
import { performanceControllerFns } from "../controllers/performanceController.js";
import { protect } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/roleMiddleware.js";

const router = express.Router();
const {
  getPerformances,
  createPerformance,
  updatePerformance,
  deletePerformance,
} = performanceControllerFns;

router.use(protect);
router.get("/", getPerformances);
router.post("/", authorize("superadmin", "hr", "manager"), createPerformance);
router.put("/:id", authorize("superadmin", "hr", "manager"), updatePerformance);
router.delete("/:id", authorize("superadmin", "hr"), deletePerformance);

export default router;
