import multer from "multer";
import { cloudinary } from "../config/cloudinary.js";
import { Readable } from "stream";

// Use memory storage so we can pipe to Cloudinary
const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  const allowed = [
    "image/jpeg",
    "image/png",
    "image/webp",
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ];
  if (allowed.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(
      new Error(
        "Unsupported file type. Allowed: JPEG, PNG, WEBP, PDF, DOC, DOCX",
      ),
      false,
    );
  }
};

export const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
});

// Check if Cloudinary credentials are properly configured
const isCloudinaryConfigured = () => {
  const name = process.env.CLOUDINARY_CLOUD_NAME;
  const key = process.env.CLOUDINARY_API_KEY;
  const secret = process.env.CLOUDINARY_API_SECRET;
  return (
    name &&
    key &&
    secret &&
    name !== "your_cloud_name" &&
    key !== "your_api_key" &&
    secret !== "your_api_secret"
  );
};

// Upload buffer to Cloudinary — returns null if Cloudinary is not configured
export const uploadToCloudinary = (buffer, folder, resourceType = "auto") => {
  if (!isCloudinaryConfigured()) {
    const error = new Error(
      "Cloudinary is not configured. Check CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in your .env file.",
    );
    console.error("[uploadMiddleware]", error.message);
    return Promise.reject(error);
  }

  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      { folder, resource_type: resourceType },
      (error, result) => {
        if (error) reject(error);
        else resolve(result);
      },
    );
    const readableStream = new Readable();
    readableStream.push(buffer);
    readableStream.push(null);
    readableStream.pipe(uploadStream);
  });
};
