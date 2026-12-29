
import { Router } from "express";
import { uploadDocument } from "../controllers/uploadController";
import { authenticateToken } from "../middleware/authMiddleware";
import { upload } from "../config/upload";

const router = Router();

router.use(authenticateToken);

router.post("/", upload.single("file"), uploadDocument);

export default router;
