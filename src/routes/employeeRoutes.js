import express from "express";
import { employeeControllerFns } from "../controllers/employeeController";
import { protect } from "../middleware/authMiddleware";
import { authorize } from "../middleware/roleMiddleware";
import { upload } from "../middleware/uploadMiddleware";

const router = express.Router();
const {
  getEmployees,
  getEmployee,
  createEmployee,
  updateEmployee,
  deleteEmployee,
} = employeeControllerFns;

router.use(protect);
router.get("/", authorize("superadmin", "hr", "manager"), getEmployees);
router.get("/:id", getEmployee);
router.post(
  "/",
  authorize("superadmin", "hr"),
  upload.single("profilePhoto"),
  createEmployee,
);
router.put(
  "/:id",
  authorize("superadmin", "hr"),
  upload.single("profilePhoto"),
  updateEmployee,
);
router.delete("/:id", authorize("superadmin"), deleteEmployee);

export default router;
