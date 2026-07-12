import mongoose from "mongoose";

const jobSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Department",
      required: true,
    },
    description: { type: String, required: true },
    requirements: [{ type: String }],
    skills: [{ type: String }],
    location: { type: String },
    salary: {
      min: Number,
      max: Number,
      currency: { type: String, default: "INR" },
    },
    type: {
      type: String,
      enum: ["full-time", "part-time", "contract", "internship"],
      default: "full-time",
    },
    status: {
      type: String,
      enum: ["open", "closed", "on-hold"],
      default: "open",
    },
    openings: { type: Number, default: 1 },
    postedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    deadline: { type: Date },
  },
  { timestamps: true },
);
export const jobModel = mongoose.model("Job", jobSchema);
