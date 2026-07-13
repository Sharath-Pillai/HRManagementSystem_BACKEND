import express from "express";
import { recruitmentControllerFn } from "../controllers/recruitmentController.js";
import { authorize } from "../middleware/roleMiddleware.js";
import { protect } from "../middleware/authMiddleware.js";
import { upload } from "../middleware/uploadMiddleware.js";

const router = express.Router();
const {
  getJobs,
  createJob,
  updateJob,
  deleteJob,
  getCandidates,
  createCandidate,
  updateCandidateStatus,
  scheduleInterview,
} = recruitmentControllerFn;

router.use(protect);

// Jobs
router.get("/jobs", getJobs);
router.post("/jobs", authorize("superadmin", "hr"), createJob);
router.put("/jobs/:id", authorize("superadmin", "hr"), updateJob);
router.delete("/jobs/:id", authorize("superadmin", "hr"), deleteJob);

// Candidates
router.get("/candidates", authorize("superadmin", "hr"), getCandidates);
router.post(
  "/candidates",
  authorize("superadmin", "hr"),
  upload.single("resume"),
  createCandidate,
);
router.put(
  "/candidates/:id/status",
  authorize("superadmin", "hr"),
  updateCandidateStatus,
);
router.post(
  "/candidates/:id/interview",
  authorize("superadmin", "hr"),
  scheduleInterview,
);

export default router;
