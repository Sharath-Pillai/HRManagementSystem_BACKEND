import express from "express";
import { performanceControllerFns } from "../controllers/performanceController";
import { protect } from "../middleware/authMiddleware";
import { authorize } from "../middleware/roleMiddleware";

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
