import express from "express";
import { registerUser, loginUser, fetchUsers, updateProfile } from "../controllers/userController.js";
import { protect, adminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

// Public routes
router.post("/register", registerUser);
router.post("/login", loginUser);

// Protected routes
router.get("/fetch-users", protect, adminOnly, fetchUsers);
router.put("/profile", protect, updateProfile);

export default router;
