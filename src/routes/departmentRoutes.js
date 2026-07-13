import express from "express";
import { departmentControllerFns } from "../controllers/departmentController";
import { protect } from "../middleware/authMiddleware";
import { authorize } from "../middleware/roleMiddleware";

const router = express.Router();
const { getDepartments, createDepartment, updateDepartment, deleteDepartment } =
  departmentControllerFns;

router.use(protect);
router.get("/", getDepartments);
router.post("/", authorize("superadmin", "hr"), createDepartment);
router.put("/:id", authorize("superadmin", "hr"), updateDepartment);
router.delete("/:id", authorize("superadmin"), deleteDepartment);

export default router;
