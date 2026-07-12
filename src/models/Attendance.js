import mongoose from "mongoose";

const attendanceSchema = new mongoose.Schema(
  {
    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Employee",
      required: true,
    },
    date: { type: Date, required: true },
    checkIn: { type: Date },
    checkOut: { type: Date },
    totalHours: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ["present", "absent", "half-day", "late", "leave"],
      default: "absent",
    },
    note: { type: String },
    location: {
      lat: Number,
      lng: Number,
    },
  },
  { timestamps: true },
);

// Ensure one attendance record per employee per day
attendanceSchema.index({ employee: 1, date: 1 }, { unique: true });

export const attendanceModel = mongoose.model("Attendance", attendanceSchema);
