
import { Response } from "express";
import { Request } from "express";
import path from "path";
import fs from "fs/promises";
import mammoth from "mammoth";
import { AppDataSource } from "../config/database";
import { Document } from "../entities/Document";
import { AuthRequest } from "../middleware/authMiddleware";
import { textToRichDocument } from "../utils/richText";

export const uploadDocument = async (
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

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select a file to upload",
      });
    }

    const file = req.file;
    const extension = path.extname(file.originalname).toLowerCase();

    let content = "";

    if (extension === ".txt" || extension === ".md") {
      content = await fs.readFile(file.path, "utf-8");
    } else if (extension === ".docx") {
      const result = await mammoth.extractRawText({
        path: file.path,
      });

      content = result.value;
    } else {
      return res.status(400).json({
        success: false,
        message: "Only TXT, MD and DOCX files are supported",
      });
    }

    const documentRepository = AppDataSource.getRepository(Document);

    const document = documentRepository.create({
      title: path.basename(file.originalname, extension),
      content: textToRichDocument(content),
      owner: { id: req.user.userId },
    });

    await documentRepository.save(document);

    return res.status(201).json({
      success: true,
      message: "File uploaded and document created successfully",
      document,
    });
  } catch (error) {
    console.error("File upload error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to upload file",
    });
  } finally {
    if (req.file) {
      await fs.unlink(req.file.path).catch(() => {});
    }
  }
};
