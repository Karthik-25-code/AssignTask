// routers/userRouters.js
import express from "express";
import {
  registerUser,
  loginUser,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
} from "../controllers/userControllers.js";
import { authenticateJWT, authorizeAdmin } from "../utils/auth.js";

const router = express.Router();

// Auth routes
router.post("/register", registerUser);
router.post("/login", loginUser);

// Protected admin routes for user management
router.get("/", authenticateJWT, authorizeAdmin, getAllUsers);
router.get("/:id", authenticateJWT, authorizeAdmin, getUserById);
router.put("/:id", authenticateJWT, authorizeAdmin, updateUser);
router.delete("/:id", authenticateJWT, authorizeAdmin, deleteUser);

export default router;
