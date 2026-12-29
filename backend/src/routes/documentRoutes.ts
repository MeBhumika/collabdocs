
import { Router } from "express";
import {
  createDocument,
  getMyDocuments,
  getSharedDocuments,
  getDocumentById,
  updateDocument,
  deleteDocument,
} from "../controllers/documentController";
import { authenticateToken } from "../middleware/authMiddleware";

const router = Router();

router.use(authenticateToken);

router.post("/", createDocument);
router.get("/", getMyDocuments);
router.get("/shared-with-me", getSharedDocuments);
router.get("/:id", getDocumentById);
router.put("/:id", updateDocument);
router.delete("/:id", deleteDocument);

export default router;
