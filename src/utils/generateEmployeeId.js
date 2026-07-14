import { employeeModel } from "../models/Employee.js";
import { UserModel } from "../models/User.js";

export const generateEmployeeId = async () => {
  // Find highest existing ID across BOTH Employee and User collections
  const [lastEmployee, lastUser] = await Promise.all([
    employeeModel
      .findOne({ employeeId: { $regex: /^EMP-\d{4}$/ } })
      .sort({ employeeId: -1 })
      .select("employeeId"),
    UserModel
      .findOne({ employeeId: { $regex: /^EMP-\d{4}$/ } })
      .sort({ employeeId: -1 })
      .select("employeeId"),
  ]);

  // Pick the highest number from either collection
  const numFromEmployee = lastEmployee?.employeeId
    ? parseInt(lastEmployee.employeeId.split("-")[1], 10)
    : 0;
  const numFromUser = lastUser?.employeeId
    ? parseInt(lastUser.employeeId.split("-")[1], 10)
    : 0;

  let nextNumber = Math.max(numFromEmployee, numFromUser) + 1;

  // Collision-safe: keep incrementing if ID is taken in either collection
  while (true) {
    const candidateId = `EMP-${String(nextNumber).padStart(4, "0")}`;
    const [empExists, userExists] = await Promise.all([
      employeeModel.findOne({ employeeId: candidateId }).select("_id"),
      UserModel.findOne({ employeeId: candidateId }).select("_id"),
    ]);
    if (!empExists && !userExists) return candidateId;
    nextNumber++;
  }
};
