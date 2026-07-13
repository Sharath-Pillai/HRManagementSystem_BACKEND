import { employeeModel } from "../models/Employee.js";
export const generateEmployeeId = async () => {
  const lastEmployee = await Employee.findOne()
    .sort({ createdAt: -1 })
    .select("employeeId");
  if (!lastEmployee || !lastEmployee.employeeId) return "EMP-0001";
  const lastNumber = parseInt(lastEmployee.employeeId.split("-")[1], 10);
  const newNumber = String(lastNumber + 1).padStart(4, "0");
  return `EMP-${newNumber}`;
};
