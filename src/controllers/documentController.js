import { documentModel } from "../models/Document.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { apiResponse } from "../utils/apiResponse.js";
import { cloudinary } from "../config/cloudinary.js";
import { uploadToCloudinary } from "../middleware/uploadMiddleware.js";

const getDocuments = asyncHandler(async (req, res) => {
  const { employeeId, category } = req.query;
  const query = {};
  if (employeeId) query.employee = employeeId;
  if (category) query.category = category;
  const docs = await documentModel.find(query)
    .populate("employee", "firstName lastName employeeId")
    .populate("uploadedBy", "name")
    .sort({ createdAt: -1 });
  apiResponse.success(res, 200, "Documents fetched.", docs);
});

const uploadDocument = asyncHandler(async (req, res) => {
  if (!req.file) return apiResponse.error(res, 400, "No file provided.");
  const { employeeId, category } = req.body;

  const result = await uploadToCloudinary(
    req.file.buffer,
    "hrms/documents",
    "raw",
  );

  const doc = await documentModel.create({
    employee: employeeId,
    fileName: req.file.originalname,
    fileUrl: result.secure_url,
    publicId: result.public_id,
    category,
    fileSize: req.file.size,
    uploadedBy: req.user._id,
  });

  apiResponse.success(res, 201, "Document uploaded.", doc);
});

const deleteDocument = asyncHandler(async (req, res) => {
  const doc = await documentModel.findById(req.params.id);
  if (!doc) return apiResponse.error(res, 404, "Document not found.");

  if (doc.publicId) {
    await cloudinary.uploader.destroy(doc.publicId, { resource_type: "raw" });
  }

  await doc.deleteOne();
  apiResponse.success(res, 200, "Document deleted.");
});

export const documentControllerFns = {
  getDocuments,
  uploadDocument,
  deleteDocument,
};
