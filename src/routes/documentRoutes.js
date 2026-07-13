import express from "express";
import { protect } from "../middleware/authMiddleware";
import { authorize } from "../middleware/roleMiddleware";
import { documentControllerFns } from "../controllers/documentController";
import { upload } from "../middleware/uploadMiddleware";

const { getDocuments, uploadDocument, deleteDocument } = documentControllerFns;
const router = express.Router();

router.use(protect);
router.get("/", getDocuments);
router.post("/upload", upload.single("file"), uploadDocument);
router.delete("/:id", authorize("superadmin", "hr"), deleteDocument);

export default router;
