import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/roleMiddleware.js";
import { documentControllerFns } from "../controllers/documentController.js";
import { upload } from "../middleware/uploadMiddleware.js";

const { getDocuments, uploadDocument, deleteDocument } = documentControllerFns;
const router = express.Router();

router.use(protect);
router.get("/", getDocuments);
router.post("/upload", upload.single("file"), uploadDocument);
router.delete("/:id", authorize("superadmin", "hr"), deleteDocument);

export default router;
