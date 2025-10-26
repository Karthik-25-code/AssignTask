// routers/taskRouters.js
import express from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
  downloadAttachment,
} from "../controllers/taskControllers.js";
import { authenticateJWT } from "../utils/auth.js";

const router = express.Router();

const UPLOAD_DIR = process.env.UPLOAD_DIR || "uploads";
const taskUploadPath = path.join(UPLOAD_DIR, "tasks");
if (!fs.existsSync(taskUploadPath)) fs.mkdirSync(taskUploadPath, { recursive: true });

// Multer config: store files to disk under uploads/tasks
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    // Ensure a per-task folder will be used (we'll create folder by task id after creating task)
    // For simplicity, store temporarily in uploads/tmp and move later in controller if needed
    const tmp = path.join(UPLOAD_DIR, "tmp");
    if (!fs.existsSync(tmp)) fs.mkdirSync(tmp, { recursive: true });
    cb(null, tmp);
  },
  filename: function (req, file, cb) {
    // keep original name prefixed by timestamp
    const unique = Date.now() + "-" + file.originalname.replace(/\s+/g, "_");
    cb(null, unique);
  },
});

// Accept up to 3 files under field name "attachments"
const upload = multer({
  storage,
  limits: { files: 3 },
  fileFilter: (req, file, cb) => {
    // accept only PDFs
    if (file.mimetype !== "application/pdf") {
      cb(new Error("Only PDF files are allowed"));
    } else {
      cb(null, true);
    }
  },
});

router.post("/", authenticateJWT, upload.array("attachments", 3), createTask);
router.get("/", authenticateJWT, getTasks); // supports filtering, sorting, pagination
router.get("/:id", authenticateJWT, getTaskById);
router.put("/:id", authenticateJWT, upload.array("attachments", 3), updateTask);
router.delete("/:id", authenticateJWT, deleteTask);

// download individual attachment by path (or you can serve statically)
router.get("/:id/attachments/:filename", authenticateJWT, downloadAttachment);

export default router;
