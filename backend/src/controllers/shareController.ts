
import { Request, Response } from "express";
import { z } from "zod";
import { AppDataSource } from "../config/database";
import { User } from "../entities/User";
import { Document } from "../entities/Document";
import {
  DocumentShare,
  SharePermission,
} from "../entities/DocumentShare";
import { AuthRequest } from "../middleware/authMiddleware";

const shareSchema = z.object({
  email: z.string().trim().email(),
  permission: z.enum(["viewer", "editor"]),
});

export const shareDocument = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const validation = shareSchema.safeParse(req.body);
    const documentId = Number(req.params.id);

    if (
      !validation.success ||
      !Number.isInteger(documentId) ||
      documentId <= 0 ||
      !req.user
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid sharing details",
      });
    }

    const userRepository = AppDataSource.getRepository(User);
    const documentRepository = AppDataSource.getRepository(Document);
    const shareRepository = AppDataSource.getRepository(DocumentShare);

    const document = await documentRepository.findOne({
      where: {
        id: documentId,
        owner: { id: req.user.userId },
      },
    });

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document not found or you are not the owner",
      });
    }

    const recipient = await userRepository.findOne({
      where: {
        email: validation.data.email.toLowerCase(),
      },
    });

    if (!recipient) {
      return res.status(404).json({
        success: false,
        message:
          "No CollabDocs account was found for this email. Ask them to register first, then share the document again.",
      });
    }

    if (recipient.id === req.user.userId) {
      return res.status(400).json({
        success: false,
        message: "You cannot share a document with yourself",
      });
    }

    let share = await shareRepository.findOne({
      where: {
        document: { id: documentId },
        sharedWith: { id: recipient.id },
      },
    });

    const permission =
      validation.data.permission === "editor"
        ? SharePermission.EDITOR
        : SharePermission.VIEWER;

    if (share) {
      share.permission = permission;
    } else {
      share = shareRepository.create({
        document,
        sharedWith: recipient,
        permission,
      });
    }

    await shareRepository.save(share);

    return res.status(200).json({
      success: true,
      message: "Document shared successfully",
      sharedWith: {
        name: recipient.name,
        email: recipient.email,
      },
      permission: share.permission,
    });
  } catch (error) {
    console.error("Share document error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to share document",
    });
  }
};
