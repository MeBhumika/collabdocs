
import express from "express";
import cors from "cors";
import helmet from "helmet";
import { AppDataSource } from "./config/database";
import authRoutes from "./controllers/authRoutes";
import documentRoutes from "./routes/documentRoutes";
import shareRoutes from "./routes/shareRoutes";
import uploadRoutes from "./routes/uploadRoutes";

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true,
  })
);
// Rich-text JSON is larger than source text; allow autosaves for the 5 MB import limit.
app.use(express.json({ limit: "12mb" }));
app.use("/api/auth", authRoutes);
app.use("/api/documents", documentRoutes);
app.use("/api/documents", shareRoutes);
app.use("/api/upload", uploadRoutes);

app.get("/api/health", (_req, res) => {
  res.json({
    success: true,
    message: "CollabDocs API is running",
  });
});

const PORT = Number(process.env.PORT) || 5000;

AppDataSource.initialize()
  .then(() => {
    console.log("MySQL database connected successfully.");

    app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.error("Database connection failed:", error);
    process.exit(1);
  });
