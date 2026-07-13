import express from "express";
import { designationControllerFns } from "../controllers/designationController.js";
import { protect } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/roleMiddleware.js";

const router = express.Router();
const {
  getDesignations,
  createDesignation,
  updateDesignation,
  deleteDesignation,
} = designationControllerFns;
router.use(protect);
router.get("/", getDesignations);
router.post("/", authorize("superadmin", "hr"), createDesignation);
router.put("/:id", authorize("superadmin", "hr"), updateDesignation);
router.delete("/:id", authorize("superadmin"), deleteDesignation);

export default router;
