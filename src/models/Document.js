import mongoose from "mongoose";

const documentSchema = new mongoose.Schema(
  {
    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Employee",
      required: true,
    },
    fileName: { type: String, required: true },
    fileUrl: { type: String, required: true },
    publicId: { type: String }, // Cloudinary public ID for deletion
    category: {
      type: String,
      enum: [
        "offer-letter",
        "joining-letter",
        "id-proof",
        "certificate",
        "salary-slip",
        "other",
      ],
      required: true,
    },
    fileSize: { type: Number },
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true },
);

export const documentModel = mongoose.model("Document", documentSchema);
