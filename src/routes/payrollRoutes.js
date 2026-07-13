import express from "express";
import { payrollControllerFn } from "../controllers/payrollController.js";
import { protect } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/roleMiddleware.js";

const router = express.Router();
const { generatePayroll, getPayrolls, getPayroll } = payrollControllerFn;

router.use(protect);
router.post("/generate", authorize("superadmin", "hr"), generatePayroll);
router.get("/", getPayrolls);
router.get("/:id", getPayroll);

export default router;
