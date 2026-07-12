import mongoose from "mongoose";

const payrollSchema = new mongoose.Schema(
  {
    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Employee",
      required: true,
    },
    month: { type: Number, required: true, min: 1, max: 12 },
    year: { type: Number, required: true },
    basicSalary: { type: Number, required: true, min: 0 },
    bonus: { type: Number, default: 0 },
    deductions: {
      tax: { type: Number, default: 0 },
      insurance: { type: Number, default: 0 },
      other: { type: Number, default: 0 },
    },
    totalDeductions: { type: Number, default: 0 },
    netSalary: { type: Number },
    status: { type: String, enum: ["draft", "paid"], default: "draft" },
    paidAt: { type: Date },
    generatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    notes: { type: String },
  },
  { timestamps: true },
);

// Unique payroll per employee per month/year
payrollSchema.index({ employee: 1, month: 1, year: 1 }, { unique: true });

// Auto-calculate net salary
payrollSchema.pre("save", function (next) {
  this.totalDeductions =
    (this.deductions.tax || 0) +
    (this.deductions.insurance || 0) +
    (this.deductions.other || 0);
  this.netSalary = this.basicSalary + (this.bonus || 0) - this.totalDeductions;
  next();
});

export const payrollModel = mongoose.model("Payroll", payrollSchema);
