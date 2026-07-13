import express from "express";
import { notificationControllerFns } from "../controllers/notificationController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();
const { getNotifications, markAsRead, markAllAsRead, deleteNotification } =
  notificationControllerFns;

router.use(protect);
router.get("/", getNotifications);
router.put("/read-all", markAllAsRead);
router.put("/:id/read", markAsRead);
router.delete("/:id", deleteNotification);

export default router;
