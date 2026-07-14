import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcrypt";
import { UserModel } from "../models/User.js";
import { departmentModel } from "../models/Department.js";
import { designationModel } from "../models/Designation.js";
import { employeeModel } from "../models/Employee.js";

dotenv.config();

const connectDB = async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log("MongoDB connected for seeding");
};

const seedData = async () => {
  try {
    await connectDB();

    // Clear existing data
    await Promise.all([
      UserModel.deleteMany({}),
      departmentModel.deleteMany({}),
      designationModel.deleteMany({}),
      employeeModel.deleteMany({}),
    ]);
    console.log("Cleared existing data");

    // ─── Create Departments ──────────────────────────────────────────────────
    const departments = await departmentModel.insertMany([
      {
        name: "Engineering",
        description: "Software development and architecture",
      },
      {
        name: "Human Resources",
        description: "Talent acquisition and management",
      },
      { name: "Finance", description: "Financial planning and accounting" },
      { name: "Marketing", description: "Brand and growth marketing" },
      { name: "Operations", description: "Business operations and logistics" },
    ]);
    console.log(` Created ${departments.length} departments`);

    const [engDept, hrDept, finDept, mktDept, opsDept] = departments;

    // ─── Create Designations ─────────────────────────────────────────────────
    const designations = await designationModel.insertMany([
      { title: "Software Engineer", department: engDept._id },
      { title: "Senior Developer", department: engDept._id },
      { title: "Team Lead", department: engDept._id },
      { title: "HR Manager", department: hrDept._id },
      { title: "HR Executive", department: hrDept._id },
      { title: "Accountant", department: finDept._id },
      { title: "Finance Manager", department: finDept._id },
      { title: "Marketing Executive", department: mktDept._id },
      { title: "Operations Manager", department: opsDept._id },
    ]);
    console.log(`Created ${designations.length} designations`);

    const [
      swEng,
      seniorDev,
      teamLead,
      hrManager,
      hrExec,
      accountant,
      finManager,
      mktExec,
      opsManager,
    ] = designations;

    // ─── Create Super Admin ──────────────────────────────────────────────────
    const superAdmin = await UserModel.create({
      name: "Super Admin",
      email: "admin@hrms.com",
      password: "Admin@1234",
      role: "superadmin",
      isEmailVerified: true,
      status: "active",
    });
    console.log("Created Super Admin: admin@hrms.com / Admin@1234");

    // ─── Create HR Manager User ──────────────────────────────────────────────
    const hrUser = await UserModel.create({
      name: "Priya Sharma",
      email: "hr@hrms.com",
      password: "Hr@12345",
      role: "hr",
      department: hrDept._id,
      employeeId: "EMP-0001",
      isEmailVerified: true,
      status: "active",
    });

    // ─── Create Manager User ─────────────────────────────────────────────────
    const managerUser = await UserModel.create({
      name: "Rahul Verma",
      email: "manager@hrms.com",
      password: "Manager@1234",
      role: "manager",
      department: engDept._id,
      employeeId: "EMP-0002",
      isEmailVerified: true,
      status: "active",
    });

    // ─── Create Employee Users ───────────────────────────────────────────────
    const emp1User = await UserModel.create({
      name: "Amit Kumar",
      email: "amit@hrms.com",
      password: "Emp@12345",
      role: "employee",
      department: engDept._id,
      employeeId: "EMP-0003",
      isEmailVerified: true,
      status: "active",
    });

    const emp2User = await UserModel.create({
      name: "Sneha Patel",
      email: "sneha@hrms.com",
      password: "Emp@12345",
      role: "employee",
      department: engDept._id,
      employeeId: "EMP-0004",
      isEmailVerified: true,
      status: "active",
    });

    const emp3User = await UserModel.create({
      name: "Ananya Singh",
      email: "ananya@hrms.com",
      password: "Emp@12345",
      role: "employee",
      department: finDept._id,
      employeeId: "EMP-0005",
      isEmailVerified: true,
      status: "active",
    });

    console.log(" Created 5 users (admin, hr, manager, 3 employees)");

    // ─── Create Employee Records ─────────────────────────────────────────────
    const hrEmployee = await employeeModel.create({
      user: hrUser._id,
      employeeId: "EMP-0001",
      firstName: "Priya",
      lastName: "Sharma",
      email: "hr@hrms.com",
      phone: "+91-9876543210",
      gender: "female",
      dob: new Date("1990-03-15"),
      joiningDate: new Date("2020-01-10"),
      department: hrDept._id,
      designation: hrManager._id,
      salary: 75000,
      address: { city: "Mumbai", state: "Maharashtra", country: "India" },
      status: "active",
    });

    const managerEmployee = await employeeModel.create({
      user: managerUser._id,
      employeeId: "EMP-0002",
      firstName: "Rahul",
      lastName: "Verma",
      email: "manager@hrms.com",
      phone: "+91-9876543211",
      gender: "male",
      dob: new Date("1988-07-22"),
      joiningDate: new Date("2019-06-01"),
      department: engDept._id,
      designation: teamLead._id,
      salary: 95000,
      address: { city: "Bangalore", state: "Karnataka", country: "India" },
      status: "active",
    });

    const emp1 = await employeeModel.create({
      user: emp1User._id,
      employeeId: "EMP-0003",
      firstName: "Amit",
      lastName: "Kumar",
      email: "amit@hrms.com",
      phone: "+91-9876543212",
      gender: "male",
      dob: new Date("1995-11-08"),
      joiningDate: new Date("2022-03-14"),
      department: engDept._id,
      designation: swEng._id,
      manager: managerEmployee._id,
      salary: 55000,
      address: { city: "Pune", state: "Maharashtra", country: "India" },
      status: "active",
    });

    const emp2 = await employeeModel.create({
      user: emp2User._id,
      employeeId: "EMP-0004",
      firstName: "Sneha",
      lastName: "Patel",
      email: "sneha@hrms.com",
      phone: "+91-9876543213",
      gender: "female",
      dob: new Date("1997-05-20"),
      joiningDate: new Date("2023-01-09"),
      department: engDept._id,
      designation: swEng._id,
      manager: managerEmployee._id,
      salary: 50000,
      address: { city: "Ahmedabad", state: "Gujarat", country: "India" },
      status: "active",
    });

    const emp3 = await employeeModel.create({
      user: emp3User._id,
      employeeId: "EMP-0005",
      firstName: "Ananya",
      lastName: "Singh",
      email: "ananya@hrms.com",
      phone: "+91-9876543214",
      gender: "female",
      dob: new Date("1993-09-12"),
      joiningDate: new Date("2021-07-19"),
      department: finDept._id,
      designation: accountant._id,
      salary: 60000,
      address: { city: "Delhi", state: "Delhi", country: "India" },
      status: "active",
    });

    console.log("Created 5 employee records");

    // ─── Update department heads ─────────────────────────────────────────────
    await departmentModel.findByIdAndUpdate(hrDept._id, { head: hrUser._id });
    await departmentModel.findByIdAndUpdate(engDept._id, {
      head: managerUser._id,
    });

    console.log("\nSeed completed successfully!\n");
    console.log("─────────────────────────────────────────");
    console.log("Test Accounts:");
    console.log("  Super Admin  → admin@hrms.com     / Admin@1234");
    console.log("  HR Manager   → hr@hrms.com        / Hr@12345");
    console.log("  Team Manager → manager@hrms.com   / Manager@1234");
    console.log("  Employee 1   → amit@hrms.com      / Emp@12345");
    console.log("  Employee 2   → sneha@hrms.com     / Emp@12345");
    console.log("  Employee 3   → ananya@hrms.com    / Emp@12345");
    console.log("─────────────────────────────────────────\n");

    process.exit(0);
  } catch (error) {
    console.error(" Seed failed:", error.message);
    process.exit(1);
  }
};

seedData();
