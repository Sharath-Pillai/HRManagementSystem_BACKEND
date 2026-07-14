import { departmentModel } from "../models/Department.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { apiResponse } from "../utils/apiResponse.js";

const getDepartments = asyncHandler(async (req, res) => {
  const departments = await departmentModel.find({ isActive: true })
    .populate("head", "name email")
    .sort({ name: 1 });
  apiResponse.success(res, 200, "Departments fetched.", departments);
});

const createDepartment = asyncHandler(async (req, res) => {
  const dept = await departmentModel.create(req.body);
  apiResponse.success(res, 201, "Department created.", dept);
});

const updateDepartment = asyncHandler(async (req, res) => {
  const dept = await departmentModel.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!dept) return apiResponse.error(res, 404, "Department not found.");
  apiResponse.success(res, 200, "Department updated.", dept);
});

const deleteDepartment = asyncHandler(async (req, res) => {
  const dept = await departmentModel.findById(req.params.id);
  if (!dept) return apiResponse.error(res, 404, "Department not found.");
  dept.isActive = false;
  await dept.save();
  apiResponse.success(res, 200, "Department deactivated.");
});

export const departmentControllerFns = {
  getDepartments,
  createDepartment,
  updateDepartment,
  deleteDepartment,
};
