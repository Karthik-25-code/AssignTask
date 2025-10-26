// server.js
import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import { connectDB } from "./db.js";
import userRouter from "./routers/userRouters.js";
import taskRouter from "./routers/taskRouters.js";
import path from "path";
import fs from "fs";

dotenv.config();

const PORT = process.env.PORT || 5000;
const app = express();

app.use(cors());
app.use(express.json());

// Ensure upload directory exists
const UPLOAD_DIR = process.env.UPLOAD_DIR || "uploads";
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

// Serve uploaded files statically (so frontend can view/download)
app.use(`/uploads`, express.static(path.join(process.cwd(), UPLOAD_DIR)));

app.use("/api/users", userRouter);
app.use("/api/tasks", taskRouter);

// basic root
app.get("/", (req, res) => res.send("Task Management API running"));

connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("Failed to connect DB:", err);
    process.exit(1);
  });
