import { notificationModel } from "../models/Notification.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { apiResponse } from "../utils/apiResponse.js";

const getNotifications = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20 } = req.query;
  const skip = (parseInt(page) - 1) * parseInt(limit);

  const [notifications, total, unreadCount] = await Promise.all([
    notificationModel.find({ user: req.user._id })
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 }),
    notificationModel.countDocuments({ user: req.user._id }),
    notificationModel.countDocuments({ user: req.user._id, isRead: false }),
  ]);

  apiResponse.success(res, 200, "Notifications fetched.", {
    notifications,
    unreadCount,
    pagination: { total, page: parseInt(page), limit: parseInt(limit) },
  });
});

const markAsRead = asyncHandler(async (req, res) => {
  await notificationModel.findByIdAndUpdate(req.params.id, { isRead: true });
  apiResponse.success(res, 200, "Notification marked as read.");
});

const markAllAsRead = asyncHandler(async (req, res) => {
  await notificationModel.updateMany(
    { user: req.user._id, isRead: false },
    { isRead: true },
  );
  apiResponse.success(res, 200, "All notifications marked as read.");
});

const deleteNotification = asyncHandler(async (req, res) => {
  await notificationModel.findByIdAndDelete(req.params.id);
  apiResponse.success(res, 200, "Notification deleted.");
});

export const notificationControllerFns = {
  getNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
};
