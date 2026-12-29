
import { Response } from "express";
import { z } from "zod";
import { AppDataSource } from "../config/database";
import { Document } from "../entities/Document";
import { AuthRequest } from "../middleware/authMiddleware";
import { DocumentShare } from "../entities/DocumentShare";

// Validation for creating a document
const createDocumentSchema = z.object({
  title: z.string().trim().min(1).max(200).optional(),
  content: z.string().optional(),
});

// Validation for document ID
const documentIdSchema = z.object({
  id: z.coerce.number().int().positive(),
});

// Validation for updating a document
const updateDocumentSchema = z
  .object({
    title: z.string().trim().min(1).max(200).optional(),
    content: z.string().optional(),
  })
  .refine(
    (data) => data.title !== undefined || data.content !== undefined,
    { message: "Provide a title or content to update" }
  );

// Find a document accessible by its owner or a shared user
const findAccessibleDocument = async (
  documentId: number,
  userId: number
) => {
  const documentRepository = AppDataSource.getRepository(Document);

  return documentRepository
    .createQueryBuilder("document")
    .leftJoinAndSelect("document.owner", "owner")
    .leftJoinAndSelect(
      "document.shares",
      "share",
      "share.shared_with_id = :userId",
      { userId }
    )
    .leftJoinAndSelect("share.sharedWith", "sharedWith")
    .where("document.id = :documentId", { documentId })
    .andWhere(
      "(owner.id = :userId OR sharedWith.id = :userId)",
      { userId }
    )
    .getOne();
};

// Create a new document
export const createDocument = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const validation = createDocumentSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid document details",
        errors: validation.error.issues,
      });
    }

    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const documentRepository = AppDataSource.getRepository(Document);

    const document = documentRepository.create({
      title: validation.data.title || "Untitled Document",
      content: validation.data.content || "",
      owner: { id: req.user.userId },
    });

    await documentRepository.save(document);

    return res.status(201).json({
      success: true,
      message: "Document created successfully",
      document,
    });
  } catch (error) {
    console.error("Create document error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create document",
    });
  }
};

// Get documents owned by the logged-in user
export const getMyDocuments = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const documentRepository = AppDataSource.getRepository(Document);

    const documents = await documentRepository.find({
      where: {
        owner: { id: req.user.userId },
      },
      order: {
        updatedAt: "DESC",
      },
    });

    return res.status(200).json({
      success: true,
      count: documents.length,
      documents,
    });
  } catch (error) {
    console.error("Get documents error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch documents",
    });
  }
};

// Get documents shared with the logged-in user
export const getSharedDocuments = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const shareRepository = AppDataSource.getRepository(
      DocumentShare
    );

    const shares = await shareRepository.find({
      where: {
        sharedWith: { id: req.user.userId },
      },
      relations: {
        document: {
          owner: true,
        },
      },
      order: {
        createdAt: "DESC",
      },
    });

    const documents = shares.map((share) => ({
      ...share.document,
      permission: share.permission,
      sharedAt: share.createdAt,
    }));

    return res.status(200).json({
      success: true,
      count: documents.length,
      documents,
    });
  } catch (error) {
    console.error("Get shared documents error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch shared documents",
    });
  }
};

// Get one document (owner or shared user)
export const getDocumentById = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const validation = documentIdSchema.safeParse(req.params);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid document ID",
      });
    }

    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const document = await findAccessibleDocument(
      validation.data.id,
      req.user.userId
    );

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document not found or access denied",
      });
    }

    const isOwner = document.owner.id === req.user.userId;

    const userShare = document.shares?.find(
      (share) => share.sharedWith?.id === req.user!.userId
    );

    return res.status(200).json({
      success: true,
      document,
      access: {
        role: isOwner ? "owner" : userShare?.permission,
        isOwner,
        permission: isOwner ? "owner" : userShare?.permission,
      },
    });
  } catch (error) {
    console.error("Get document error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch document",
    });
  }
};

// Update a document (owner or shared editor)
export const updateDocument = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const validation = updateDocumentSchema.safeParse(req.body);
    const idValidation = documentIdSchema.safeParse(req.params);

   if (!idValidation.success) {
  return res.status(400).json({
    success: false,
    message: "Invalid document ID",
    errors: idValidation.error.issues,
  });
}

if (!validation.success) {
  return res.status(400).json({
    success: false,
    message: "Invalid document details",
    errors: validation.error.issues,
  });
}

    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const documentRepository = AppDataSource.getRepository(Document);

    const document = await findAccessibleDocument(
      idValidation.data.id,
      req.user.userId
    );

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document not found or access denied",
      });
    }

    const isOwner = document.owner.id === req.user.userId;

    const userShare = document.shares?.find(
      (share) => share.sharedWith?.id === req.user!.userId
    );

    if (!isOwner && userShare?.permission !== "editor") {
      return res.status(403).json({
        success: false,
        message: "You only have viewing permission",
      });
    }

    if (validation.data.title !== undefined) {
      document.title = validation.data.title;
    }

    if (validation.data.content !== undefined) {
      document.content = validation.data.content;
    }

    await documentRepository.save(document);

    return res.status(200).json({
      success: true,
      message: "Document updated successfully",
      document,
    });
  } catch (error) {
    console.error("Update document error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update document",
    });
  }
};

// Delete a document (owner only)
export const deleteDocument = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const validation = documentIdSchema.safeParse(req.params);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid document ID",
      });
    }

    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const documentRepository = AppDataSource.getRepository(Document);

    const document = await documentRepository.findOne({
      where: {
        id: validation.data.id,
        owner: { id: req.user.userId },
      },
    });

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document not found or you are not the owner",
      });
    }

    await documentRepository.remove(document);

    return res.status(200).json({
      success: true,
      message: "Document deleted successfully",
    });
  } catch (error) {
    console.error("Delete document error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete document",
    });
  }
};
