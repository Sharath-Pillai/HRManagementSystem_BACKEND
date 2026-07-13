import express from "express";
import { payrollControllerFn } from "../controllers/payrollController";
import { protect } from "../middleware/authMiddleware";
import { authorize } from "../middleware/roleMiddleware";

const router = express.Router();
const { generatePayroll, getPayrolls, getPayroll } = payrollControllerFn;

router.use(protect);
router.post("/generate", authorize("superadmin", "hr"), generatePayroll);
router.get("/", getPayrolls);
router.get("/:id", getPayroll);

export default router;
