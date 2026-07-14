import { payrollModel } from "../models/Payroll.js";
import { employeeModel } from "../models/Employee.js";
import { notificationModel } from "../models/Notification.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { apiResponse } from "../utils/apiResponse.js";
import { computePayroll, calculateTax } from "../services/payrollService.js";
import { emitNewNotification } from "../services/socketService.js";

// @desc    Generate payroll for an employee
// @route   POST /api/payroll/generate
// @access  Private (hr, superadmin)
const generatePayroll = asyncHandler(async (req, res) => {
  const { employeeId, month, year, bonus = 0, deductions = {} } = req.body;

  const employee = await employeeModel.findById(employeeId);
  if (!employee) return apiResponse.error(res, 404, "Employee not found.");

  // Check if payroll already exists
  const existing = await payrollModel.findOne({ employee: employeeId, month, year });
  if (existing)
    return apiResponse.error(
      res,
      409,
      `Payroll for ${month}/${year} already exists.`,
    );

  const taxAmount = deductions.tax ?? calculateTax(employee.salary * 12);
  const computed = computePayroll({
    basicSalary: employee.salary,
    bonus,
    deductions: {
      tax: taxAmount,
      insurance: deductions.insurance || 0,
      other: deductions.other || 0,
    },
  });

  const payroll = await payrollModel.create({
    employee: employeeId,
    month,
    year,
    ...computed,
    status: "paid",
    paidAt: new Date(),
    generatedBy: req.user._id,
    notes: req.body.notes,
  });

  // Notify employee
  const notification = await notificationModel.create({
    user: employee.user,
    title: "💰 Salary Credited",
    message: `Your salary of ₹${computed.netSalary.toLocaleString()} for ${month}/${year} has been processed.`,
    type: "payroll",
  });
  emitNewNotification(employee.user.toString(), notification);

  apiResponse.success(res, 201, "Payroll generated.", payroll);
});

// @desc    Get all payrolls (hr) or own (employee)
// @route   GET /api/payroll
// @access  Private
const getPayrolls = asyncHandler(async (req, res) => {
  const { month, year, employeeId, page = 1, limit = 10 } = req.query;
  const query = {};

  if (req.user.role === "employee") {
    const emp = await employeeModel.findOne({ user: req.user._id });
    if (!emp) return apiResponse.error(res, 404, "Employee not found.");
    query.employee = emp._id;
  } else {
    if (employeeId) query.employee = employeeId;
  }

  if (month) query.month = parseInt(month);
  if (year) query.year = parseInt(year);

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const [payrolls, total] = await Promise.all([
    payrollModel.find(query)
      .populate("employee", "firstName lastName employeeId department")
      .populate("generatedBy", "name")
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ year: -1, month: -1 }),
    payrollModel.countDocuments(query),
  ]);

  apiResponse.success(res, 200, "Payrolls fetched.", {
    payrolls,
    pagination: { total, page: parseInt(page), limit: parseInt(limit) },
  });
});

// @desc    Get single payroll (salary slip)
// @route   GET /api/payroll/:id
// @access  Private
const getPayroll = asyncHandler(async (req, res) => {
  const payroll = await payrollModel.findById(req.params.id)
    .populate(
      "employee",
      "firstName lastName employeeId department designation",
    )
    .populate("generatedBy", "name");
  if (!payroll) return apiResponse.error(res, 404, "Payroll not found.");

  // Employees can only see their own
  if (req.user.role === "employee") {
    const emp = await employeeModel.findOne({ user: req.user._id });
    if (!emp || payroll.employee._id.toString() !== emp._id.toString()) {
      return apiResponse.error(res, 403, "Access denied.");
    }
  }

  apiResponse.success(res, 200, "Payroll fetched.", payroll);
});

export const payrollControllerFn = { generatePayroll, getPayrolls, getPayroll };
