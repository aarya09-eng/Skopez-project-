import express from "express";
import {
  addCategory,
  deleteCategory,
  fetchBanner,
  updateBanner,
  updateCategory,
} from "../controllers/adminController.js";
import { protect, adminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/fetch-banner", protect, adminOnly, fetchBanner);
router.post("/update-banner", protect, adminOnly, updateBanner);
router.post("/add-category", protect, adminOnly, addCategory);
router.put("/update-category", protect, adminOnly, updateCategory);
router.delete("/delete-category/:category", protect, adminOnly, deleteCategory);

export default router;
