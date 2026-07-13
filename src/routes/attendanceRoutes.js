import express from "express";
const router = express.Router();
import { attendanceControllerFns } from "../controllers/attendanceController";
const { checkIn, checkOut, getAttendance, getAttendanceReport } =
  attendanceControllerFns;
import { protect } from "../middleware/authMiddleware";
import { authorize } from "../middleware/roleMiddleware";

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
