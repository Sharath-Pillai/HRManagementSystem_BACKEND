import express from "express";
const router = express.Router();
import { attendanceControllerFns } from "../controllers/attendanceController.js";
const { checkIn, checkOut, getAttendance, getAttendanceReport } =
  attendanceControllerFns;
import { protect } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/roleMiddleware.js";

router.use(protect);
router.post("/checkin", checkIn);
router.post("/checkout", checkOut);
router.get("/", getAttendance);
router.get(
  "/report",
  authorize("superadmin", "hr", "manager"),
  getAttendanceReport,
);

export default router;
