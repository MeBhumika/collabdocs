import { Router } from "express";
import { shareDocument } from "../controllers/shareController";
import { authenticateToken } from "../middleware/authMiddleware";

const router = Router();

router.use(authenticateToken);

router.post("/:id/share", shareDocument);

export default router;