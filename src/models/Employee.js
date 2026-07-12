import mongoose from "mongoose";

const employeeSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    employeeId: { type: String, required: true, unique: true },
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    phone: { type: String },
    gender: { type: String, enum: ["male", "female", "other"] },
    dob: { type: Date },
    joiningDate: { type: Date, required: true },
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Department",
      required: true,
    },
    designation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Designation",
      required: true,
    },
    manager: { type: mongoose.Schema.Types.ObjectId, ref: "Employee" },
    salary: { type: Number, required: true, min: 0 },
    address: {
      street: String,
      city: String,
      state: String,
      country: String,
      zipCode: String,
    },
    emergencyContact: {
      name: String,
      relation: String,
      phone: String,
    },
    profilePhoto: { type: String, default: "" },
    status: {
      type: String,
      enum: ["active", "inactive", "terminated"],
      default: "active",
    },
    leaveBalance: {
      sick: { type: Number, default: 12 },
      casual: { type: Number, default: 12 },
      paid: { type: Number, default: 15 },
      maternity: { type: Number, default: 90 },
      paternity: { type: Number, default: 15 },
    },
  },
  { timestamps: true },
);

// Virtual for full name
employeeSchema.virtual("fullName").get(function () {
  return `${this.firstName} ${this.lastName}`;
});

employeeSchema.set("toJSON", { virtuals: true });
employeeSchema.set("toObject", { virtuals: true });

export const employeeModel = mongoose.model("Employee", employeeSchema);
