import { designationModel } from "../models/Designation.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { apiResponse } from "../utils/apiResponse.js";

const getDesignations = asyncHandler(async (req, res) => {
  const filter = { isActive: true };
  if (req.query.department) filter.department = req.query.department;
  const designations = await designationModel.find(filter)
    .populate("department", "name")
    .sort({ title: 1 });
  apiResponse.success(res, 200, "Designations fetched.", designations);
});

const createDesignation = asyncHandler(async (req, res) => {
  const desig = await designationModel.create(req.body);
  apiResponse.success(res, 201, "Designation created.", desig);
});

const updateDesignation = asyncHandler(async (req, res) => {
  const desig = await designationModel.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!desig) return apiResponse.error(res, 404, "Designation not found.");
  apiResponse.success(res, 200, "Designation updated.", desig);
});

const deleteDesignation = asyncHandler(async (req, res) => {
  const desig = await designationModel.findById(req.params.id);
  if (!desig) return apiResponse.error(res, 404, "Designation not found.");
  desig.isActive = false;
  await desig.save();
  apiResponse.success(res, 200, "Designation deactivated.");
});

export const designationControllerFns = {
  getDesignations,
  createDesignation,
  updateDesignation,
  deleteDesignation,
};
