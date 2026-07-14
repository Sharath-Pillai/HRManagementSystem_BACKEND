import { performanceModel } from "../models/Performance.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { apiResponse } from "../utils/apiResponse.js";

const getPerformances = asyncHandler(async (req, res) => {
  const { employeeId, reviewPeriod } = req.query;
  const query = {};
  if (employeeId) query.employee = employeeId;
  if (reviewPeriod) query.reviewPeriod = reviewPeriod;
  const performances = await performanceModel.find(query)
    .populate("employee", "firstName lastName employeeId")
    .populate("reviewer", "name")
    .sort({ createdAt: -1 });
  apiResponse.success(res, 200, "Performance reviews fetched.", performances);
});

const createPerformance = asyncHandler(async (req, res) => {
  const perf = await performanceModel.create({
    ...req.body,
    reviewer: req.user._id,
  });
  apiResponse.success(res, 201, "Performance review created.", perf);
});

const updatePerformance = asyncHandler(async (req, res) => {
  const perf = await performanceModel.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!perf)
    return apiResponse.error(res, 404, "Performance review not found.");
  apiResponse.success(res, 200, "Performance review updated.", perf);
});

const deletePerformance = asyncHandler(async (req, res) => {
  await performanceModel.findByIdAndDelete(req.params.id);
  apiResponse.success(res, 200, "Performance review deleted.");
});

export const performanceControllerFns = {
  getPerformances,
  createPerformance,
  updatePerformance,
  deletePerformance,
};
