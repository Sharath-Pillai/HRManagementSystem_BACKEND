import { attendanceModel } from "../models/Attendance.js";
import { employeeModel } from "../models/Employee.js";
import { apiResponse } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { emitAttendanceUpdate } from "../services/socketService.js";

const getTodayStart = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
};

// @desc    Clock In
// @route   POST /api/attendance/checkin
// @access  Private (employee)
const checkIn = asyncHandler(async (req, res) => {
  const employee = await employeeModel.findOne({ user: req.user._id });
  if (!employee)
    return apiResponse.error(res, 404, "Employee record not found.");

  const today = getTodayStart();
  const existing = await attendanceModel.findOne({
    employee: employee._id,
    date: today,
  });
  if (existing && existing.checkIn) {
    return apiResponse.error(res, 400, "Already checked in today.");
  }

  const now = new Date();
  const checkInHour = now.getHours();
  let status = "present";
  if (checkInHour >= 10) status = "late"; // Late if after 10 AM

  const attendance = await attendanceModel
    .findOneAndUpdate(
      { employee: employee._id, date: today },
      { checkIn: now, status },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    )
    .populate("employee", "firstName lastName employeeId");

  emitAttendanceUpdate({ type: "checkin", attendance });
  apiResponse.success(res, 200, "Checked in successfully.", attendance);
});

// @desc    Clock Out
// @route   POST /api/attendance/checkout
// @access  Private (employee)
const checkOut = asyncHandler(async (req, res) => {
  const employee = await employeeModel.findOne({ user: req.user._id });
  if (!employee)
    return apiResponse.error(res, 404, "Employee record not found.");

  const today = getTodayStart();
  const attendance = await attendanceModel.findOne({
    employee: employee._id,
    date: today,
  });
  if (!attendance || !attendance.checkIn) {
    return apiResponse.error(res, 400, "You have not checked in today.");
  }
  if (attendance.checkOut) {
    return apiResponse.error(res, 400, "Already checked out today.");
  }

  const now = new Date();
  const totalMs = now - attendance.checkIn;
  const totalHours = parseFloat((totalMs / (1000 * 60 * 60)).toFixed(2));

  if (totalHours < 4) attendance.status = "half-day";

  attendance.checkOut = now;
  attendance.totalHours = totalHours;
  await attendance.save();

  emitAttendanceUpdate({ type: "checkout", attendance });
  apiResponse.success(res, 200, "Checked out successfully.", attendance);
});

// @desc    Get attendance (admin: all, employee: own)
// @route   GET /api/attendance
// @access  Private
const getAttendance = asyncHandler(async (req, res) => {
  const { date, employeeId, month, year, page = 1, limit = 30 } = req.query;
  const query = {};

  if (req.user.role === "employee") {
    const emp = await employeeModel.findOne({ user: req.user._id });
    if (!emp) return apiResponse.error(res, 404, "Employee not found.");
    query.employee = emp._id;
  } else {
    if (employeeId) query.employee = employeeId;
  }

  if (date) {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    query.date = d;
  } else if (month && year) {
    query.date = {
      $gte: new Date(year, month - 1, 1),
      $lt: new Date(year, month, 1),
    };
  }

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const [records, total] = await Promise.all([
    attendanceModel
      .find(query)
      .populate("employee", "firstName lastName employeeId department")
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ date: -1 }),
    attendanceModel.countDocuments(query),
  ]);

  apiResponse.success(res, 200, "Attendance fetched.", {
    records,
    pagination: { total, page: parseInt(page), limit: parseInt(limit) },
  });
});

// @desc    Get attendance report (monthly summary)
// @route   GET /api/attendance/report
// @access  Private (hr, manager)
const getAttendanceReport = asyncHandler(async (req, res) => {
  const { month = new Date().getMonth() + 1, year = new Date().getFullYear() } =
    req.query;

  const startDate = new Date(year, month - 1, 1);
  const endDate = new Date(year, month, 1);

  const report = await attendanceModel.aggregate([
    { $match: { date: { $gte: startDate, $lt: endDate } } },
    {
      $group: {
        _id: "$employee",
        present: { $sum: { $cond: [{ $eq: ["$status", "present"] }, 1, 0] } },
        absent: { $sum: { $cond: [{ $eq: ["$status", "absent"] }, 1, 0] } },
        late: { $sum: { $cond: [{ $eq: ["$status", "late"] }, 1, 0] } },
        halfDay: { $sum: { $cond: [{ $eq: ["$status", "half-day"] }, 1, 0] } },
        totalHours: { $sum: "$totalHours" },
      },
    },
    {
      $lookup: {
        from: "employees",
        localField: "_id",
        foreignField: "_id",
        as: "employee",
      },
    },
    { $unwind: "$employee" },
  ]);

  apiResponse.success(res, 200, "Attendance report generated.", report);
});

export const attendanceControllerFns = {
  checkIn,
  checkOut,
  getAttendance,
  getAttendanceReport,
};
