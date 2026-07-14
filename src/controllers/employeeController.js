import { employeeModel } from "../models/Employee.js";
import { UserModel } from "../models/User.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { apiResponse } from "../utils/apiResponse.js";
import { generateEmployeeId } from "../utils/generateEmployeeId.js";
import { uploadToCloudinary } from "../middleware/uploadMiddleware.js";

// @desc    Get all employees (with search, filter, pagination)
// @route   GET /api/employees
// @access  Private (superadmin, hr, manager)
const getEmployees = asyncHandler(async (req, res) => {
  const {
    search,
    department,
    designation,
    status,
    page = 1,
    limit = 10,
  } = req.query;
  const query = {};

  if (search) {
    query.$or = [
      { firstName: { $regex: search, $options: "i" } },
      { lastName: { $regex: search, $options: "i" } },
      { email: { $regex: search, $options: "i" } },
      { employeeId: { $regex: search, $options: "i" } },
    ];
  }
  if (department) query.department = department;
  if (designation) query.designation = designation;
  if (status) query.status = status;

  // Managers can only see their team
  if (req.user.role === "manager") {
    const managerEmployee = await employeeModel.findOne({ user: req.user._id });
    if (managerEmployee) query.manager = managerEmployee._id;
  }

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const [employees, total] = await Promise.all([
    employeeModel
      .find(query)
      .populate("department", "name")
      .populate("designation", "title")
      .populate("manager", "firstName lastName")
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 }),
    employeeModel.countDocuments(query),
  ]);

  apiResponse.success(res, 200, "Employees fetched.", {
    employees,
    pagination: {
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      pages: Math.ceil(total / parseInt(limit)),
    },
  });
});

// @desc    Get single employee
// @route   GET /api/employees/:id
// @access  Private
const getEmployee = asyncHandler(async (req, res) => {
  const employee = await employeeModel
    .findById(req.params.id)
    .populate("department", "name")
    .populate("designation", "title")
    .populate("manager", "firstName lastName email")
    .populate("user", "email role status lastLogin");

  if (!employee) return apiResponse.error(res, 404, "Employee not found.");
  apiResponse.success(res, 200, "Employee fetched.", employee);
});

// @desc    Create employee
// @route   POST /api/employees
// @access  Private (superadmin, hr)
const createEmployee = asyncHandler(async (req, res) => {
  const {
    firstName,
    lastName,
    email,
    phone,
    gender,
    dob,
    joiningDate,
    department,
    designation,
    manager,
    salary,
    address,
    emergencyContact,
    role,
  } = req.body;

  const existingUser = await UserModel.findOne({ email });
  if (existingUser)
    return apiResponse.error(res, 409, "Email already registered.");

  const employeeId = await generateEmployeeId();

  // Create user account
  const defaultPassword = `Hrms@${Math.random().toString(36).slice(-6)}`;
  const user = await UserModel.create({
    name: `${firstName} ${lastName}`,
    email,
    password: defaultPassword,
    role: role || "employee",
    employeeId,
    department,
  });

  // Handle profile photo upload (non-blocking so employee creation still succeeds)
  let profilePhoto = "";
  if (req.file) {
    try {
      const result = await uploadToCloudinary(
        req.file.buffer,
        "hrms/employees",
      );
      profilePhoto = result?.secure_url || "";
    } catch (uploadError) {
      console.error(
        "[employeeController] Profile photo upload failed:",
        uploadError,
      );
    }
  }

  const employee = await employeeModel.create({
    user: user._id,
    employeeId,
    firstName,
    lastName,
    email,
    phone,
    gender,
    dob,
    joiningDate,
    department,
    designation,
    manager,
    salary,
    address,
    emergencyContact,
    profilePhoto,
  });

  const populated = await employeeModel
    .findById(employee._id)
    .populate("department", "name")
    .populate("designation", "title");

  apiResponse.success(
    res,
    201,
    `Employee created. Temporary password: ${defaultPassword}`,
    {
      employee: populated,
      temporaryPassword: defaultPassword,
    },
  );
});

// @desc    Update employee
// @route   PUT /api/employees/:id
// @access  Private (superadmin, hr)
const updateEmployee = asyncHandler(async (req, res) => {
  let employee = await employeeModel.findById(req.params.id);
  if (!employee) return apiResponse.error(res, 404, "Employee not found.");

  if (req.file) {
    try {
      const result = await uploadToCloudinary(
        req.file.buffer,
        "hrms/employees",
      );
      req.body.profilePhoto = result?.secure_url || "";
    } catch (uploadError) {
      console.error(
        "[employeeController] Profile photo upload failed during update:",
        uploadError,
      );
      req.body.profilePhoto = employee.profilePhoto || "";
    }
  }

  employee = await employeeModel
    .findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    })
    .populate("department", "name")
    .populate("designation", "title");

  // Sync user name if firstName/lastName changed
  if (req.body.firstName || req.body.lastName) {
    await UserModel.findByIdAndUpdate(employee.user, {
      name: `${employee.firstName} ${employee.lastName}`,
    });
  }

  apiResponse.success(res, 200, "Employee updated.", employee);
});

// @desc    Delete employee (soft delete)
// @route   DELETE /api/employees/:id
// @access  Private (superadmin)
const deleteEmployee = asyncHandler(async (req, res) => {
  const employee = await employeeModel.findById(req.params.id);
  if (!employee) return apiResponse.error(res, 404, "Employee not found.");

  employee.status = "terminated";
  await employee.save();
  await UserModel.findByIdAndUpdate(employee.user, { status: "inactive" });

  apiResponse.success(res, 200, "Employee terminated successfully.");
});

export const employeeControllerFns = {
  getEmployees,
  getEmployee,
  createEmployee,
  updateEmployee,
  deleteEmployee,
};
