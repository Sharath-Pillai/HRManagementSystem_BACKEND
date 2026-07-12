import mongoose from "mongoose";

const performanceSchema = new mongoose.Schema(
  {
    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Employee",
      required: true,
    },
    reviewer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    reviewPeriod: { type: String, required: true }, // e.g. "Q1 2024", "2024"
    kpis: [
      {
        title: { type: String },
        target: { type: String },
        achieved: { type: String },
        score: { type: Number, min: 1, max: 5 },
      },
    ],
    rating: { type: Number, required: true, min: 1, max: 5 },
    comments: { type: String },
    goals: { type: String },
    status: {
      type: String,
      enum: ["draft", "submitted", "acknowledged"],
      default: "draft",
    },
  },
  { timestamps: true },
);

export const performanceModel = mongoose.model(
  "Performance",
  performanceSchema,
);
