import express from "express";
import {
  fetchProducts,
  fetchProductDetails,
  addNewProduct,
  updateProduct,
  deleteProduct,
  fetchCategories,
} from "../controllers/productController.js";
import { protect, adminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

// Public routes
router.get("/fetch-products", fetchProducts);
router.get("/fetch-product-details/:id", fetchProductDetails);
router.get("/fetch-categories", fetchCategories);

// Protected admin routes
router.post("/add-new-product", protect, adminOnly, addNewProduct);
router.put("/update-product/:id", protect, adminOnly, updateProduct);
router.delete("/delete-product/:id", protect, adminOnly, deleteProduct);

export default router;
