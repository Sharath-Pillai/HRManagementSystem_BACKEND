import { employeeModel } from "../models/Employee.js";
import { attendanceModel } from "../models/Attendance.js";
import { leaveModel } from "../models/Leave.js";
import { payrollModel } from "../models/Payroll.js";
import { jobModel } from "../models/Job.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { apiResponse } from "../utils/apiResponse.js";

// @desc    Get dashboard stats
// @route   GET /api/dashboard/stats
// @access  Private (hr, superadmin, manager)
const getDashboardStats = asyncHandler(async (req, res) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [
    totalEmployees,
    presentToday,
    pendingLeaves,
    openJobs,
    payrollThisMonth,
  ] = await Promise.all([
    employeeModel.countDocuments({ status: "active" }),
    attendanceModel.countDocuments({
      date: today,
      status: { $in: ["present", "late"] },
    }),
    leaveModel.countDocuments({ status: "pending" }),
    jobModel.countDocuments({ status: "open" }),
    payrollModel.aggregate([
      {
        $match: {
          month: today.getMonth() + 1,
          year: today.getFullYear(),
          status: "paid",
        },
      },
      { $group: { _id: null, total: { $sum: "$netSalary" } } },
    ]),
  ]);

  const absentToday = totalEmployees - presentToday;
  const payrollTotal = payrollThisMonth[0]?.total || 0;

  apiResponse.success(res, 200, "Dashboard stats fetched.", {
    totalEmployees,
    presentToday,
    absentToday,
    pendingLeaves,
    openJobs,
    payrollThisMonth: payrollTotal,
  });
});

// @desc    Get employee growth data (last 6 months)
// @route   GET /api/dashboard/employee-growth
// @access  Private (hr, superadmin)
const getEmployeeGrowth = asyncHandler(async (req, res) => {
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
  sixMonthsAgo.setDate(1);
  sixMonthsAgo.setHours(0, 0, 0, 0);

  const data = await employeeModel.aggregate([
    { $match: { createdAt: { $gte: sixMonthsAgo } } },
    {
      $group: {
        _id: { year: { $year: "$createdAt" }, month: { $month: "$createdAt" } },
        count: { $sum: 1 },
      },
    },
    { $sort: { "_id.year": 1, "_id.month": 1 } },
  ]);

  apiResponse.success(res, 200, "Employee growth data fetched.", data);
});

// @desc    Get department distribution
// @route   GET /api/dashboard/department-distribution
// @access  Private (hr, superadmin)
const getDepartmentDistribution = asyncHandler(async (req, res) => {
  const data = await employeeModel.aggregate([
    { $match: { status: "active" } },
    { $group: { _id: "$department", count: { $sum: 1 } } },
    {
      $lookup: {
        from: "departments",
        localField: "_id",
        foreignField: "_id",
        as: "dept",
      },
    },
    { $unwind: "$dept" },
    { $project: { name: "$dept.name", count: 1, _id: 0 } },
  ]);

  apiResponse.success(res, 200, "Department distribution fetched.", data);
});

// @desc    Get attendance trend (last 7 days)
// @route   GET /api/dashboard/attendance-trend
// @access  Private (hr, superadmin, manager)
const getAttendanceTrend = asyncHandler(async (req, res) => {
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
  sevenDaysAgo.setHours(0, 0, 0, 0);

  const data = await attendanceModel.aggregate([
    { $match: { date: { $gte: sevenDaysAgo } } },
    {
      $group: {
        _id: { date: "$date", status: "$status" },
        count: { $sum: 1 },
      },
    },
    { $sort: { "_id.date": 1 } },
  ]);

  apiResponse.success(res, 200, "Attendance trend fetched.", data);
});

// @desc    Get leave statistics
// @route   GET /api/dashboard/leave-stats
// @access  Private
const getLeaveStats = asyncHandler(async (req, res) => {
  const data = await leaveModel.aggregate([
    { $group: { _id: "$status", count: { $sum: 1 } } },
  ]);
  apiResponse.success(res, 200, "Leave stats fetched.", data);
});

export const dashBoardControllerFns = {
  getDashboardStats,
  getEmployeeGrowth,
  getDepartmentDistribution,
  getAttendanceTrend,
  getLeaveStats,
};
