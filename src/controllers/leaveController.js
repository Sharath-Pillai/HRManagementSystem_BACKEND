import { leaveModel } from "../models/Leave.js";
import { employeeModel } from "../models/Employee.js";
import { notificationModel } from "../models/Notification.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { apiResponse } from "../utils/apiResponse.js";
import {sendLeaveNotificationEmail} from "../services/emailService.js";
import { emitNewNotification } from "../services/socketService.js";

// @desc    Apply for leave
// @route   POST /api/leaves/apply
// @access  Private (employee)
const applyLeave = asyncHandler(async (req, res) => {
  const { leaveType, startDate, endDate, reason } = req.body;
  const employee = await employeeModel.findOne({ user: req.user._id });
  if (!employee)
    return apiResponse.error(res, 404, "Employee record not found.");

  // Check leave balance
  const balance = employee.leaveBalance[leaveType];
  const days =
    Math.ceil(
      (new Date(endDate) - new Date(startDate)) / (1000 * 60 * 60 * 24),
    ) + 1;
  if (balance < days) {
    return apiResponse.error(
      res,
      400,
      `Insufficient ${leaveType} leave balance. Available: ${balance} days.`,
    );
  }

  // Check overlapping leaves
  const overlap = await leaveModel.findOne({
    employee: employee._id,
    status: { $ne: "rejected" },
    $or: [
      { startDate: { $lte: new Date(endDate), $gte: new Date(startDate) } },
      { endDate: { $gte: new Date(startDate), $lte: new Date(endDate) } },
    ],
  });
  if (overlap)
    return apiResponse.error(
      res,
      400,
      "You have an overlapping leave request.",
    );

  const leave = await leaveModel.create({
    employee: employee._id,
    leaveType,
    startDate,
    endDate,
    reason,
  });

  apiResponse.success(res, 201, "Leave application submitted.", leave);
});

// @desc    Get leaves
// @route   GET /api/leaves
// @access  Private
const getLeaves = asyncHandler(async (req, res) => {
  const { status, leaveType, page = 1, limit = 10 } = req.query;
  const query = {};

  if (req.user.role === "employee") {
    const emp = await employeeModel.findOne({ user: req.user._id });
    if (!emp) return apiResponse.error(res, 404, "Employee not found.");
    query.employee = emp._id;
  }

  if (status) query.status = status;
  if (leaveType) query.leaveType = leaveType;

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const [leaves, total] = await Promise.all([
    leaveModel.find(query)
      .populate("employee", "firstName lastName employeeId department")
      .populate("approvedBy", "name")
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 }),
    leaveModel.countDocuments(query),
  ]);

  apiResponse.success(res, 200, "Leaves fetched.", {
    leaves,
    pagination: { total, page: parseInt(page), limit: parseInt(limit) },
  });
});

// @desc    Approve leave
// @route   PUT /api/leaves/approve/:id
// @access  Private (hr, manager)
const approveLeave = asyncHandler(async (req, res) => {
  const leave = await leaveModel.findById(req.params.id).populate("employee");
  if (!leave) return apiResponse.error(res, 404, "Leave not found.");
  if (leave.status !== "pending")
    return apiResponse.error(res, 400, "Leave is not pending.");

  leave.status = "approved";
  leave.approvedBy = req.user._id;
  leave.approvedAt = new Date();
  await leave.save();

  // Deduct leave balance
  const employee = await employeeModel.findById(leave.employee._id);
  if (employee && employee.leaveBalance[leave.leaveType] !== undefined) {
    employee.leaveBalance[leave.leaveType] = Math.max(
      0,
      employee.leaveBalance[leave.leaveType] - leave.totalDays,
    );
    await employee.save();
  }

  // Create notification
  const notification = await notificationModel.create({
    user: employee.user,
    title: "Leave Approved ✅",
    message: `Your ${leave.leaveType} leave from ${leave.startDate.toDateString()} to ${leave.endDate.toDateString()} has been approved.`,
    type: "leave",
  });
  emitNewNotification(employee.user.toString(), notification);

  try {
    await sendLeaveNotificationEmail(
      leave.employee.email,
      `${leave.employee.firstName} ${leave.employee.lastName}`,
      "approved",
      {
        leaveType: leave.leaveType,
        startDate: leave.startDate.toDateString(),
        endDate: leave.endDate.toDateString(),
        totalDays: leave.totalDays,
      },
    );
  } catch (e) {
    console.error("Email error:", e.message);
  }

  apiResponse.success(res, 200, "Leave approved.", leave);
});

// @desc    Reject leave
// @route   PUT /api/leaves/reject/:id
// @access  Private (hr, manager)
const rejectLeave = asyncHandler(async (req, res) => {
  const { rejectionReason } = req.body;
  const leave = await leaveModel.findById(req.params.id).populate("employee");
  if (!leave) return apiResponse.error(res, 404, "Leave not found.");
  if (leave.status !== "pending")
    return apiResponse.error(res, 400, "Leave is not pending.");

  leave.status = "rejected";
  leave.approvedBy = req.user._id;
  leave.rejectionReason = rejectionReason;
  await leave.save();

  const employee = await employeeModel.findById(leave.employee._id);
  const notification = await notificationModel.create({
    user: employee.user,
    title: "Leave Rejected ❌",
    message: `Your ${leave.leaveType} leave request has been rejected. Reason: ${rejectionReason || "N/A"}`,
    type: "leave",
  });
  emitNewNotification(employee.user.toString(), notification);

  try {
    await sendLeaveNotificationEmail(
      leave.employee.email,
      `${leave.employee.firstName} ${leave.employee.lastName}`,
      "rejected",
      {
        leaveType: leave.leaveType,
        startDate: leave.startDate.toDateString(),
        endDate: leave.endDate.toDateString(),
        totalDays: leave.totalDays,
      },
    );
  } catch (e) {
    console.error("Email error:", e.message);
  }

  apiResponse.success(res, 200, "Leave rejected.", leave);
});

export const leaveControllerFns = {
  applyLeave,
  getLeaves,
  approveLeave,
  rejectLeave,
};
