import mongoose from "mongoose";
import { Product, Admin } from "../models/Schema.js";
import { isAdminUser } from "../middleware/authMiddleware.js";

const ensureCategoryExists = async (categoryName) => {
  if (!categoryName || !categoryName.trim()) return;
  const trimmed = categoryName.trim();
  let admin = await Admin.findOne();
  if (!admin) {
    admin = new Admin({ banner: "", categories: [trimmed] });
    await admin.save();
    return;
  }
  const exists = admin.categories.some((c) => c.toLowerCase() === trimmed.toLowerCase());
  if (!exists) {
    admin.categories.push(trimmed);
    await admin.save();
  }
};

// ================== Fetch Products ==================
export const fetchProducts = async (req, res) => {
  try {
    const { category, search, gender } = req.query;
    const query = {};

    if (category && category.toLowerCase() !== "all") {
      query.category = { $regex: new RegExp(`^${category.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i") };
    }
    if (gender) {
      query.gender = { $regex: new RegExp(`^${gender.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i") };
    }
    if (search && search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      query.$or = [{ title: regex }, { description: regex }, { category: regex }, { brand: regex }];
    }

    const products = await Product.find(query).sort({ createdAt: -1 });
    return res.json(products);
  } catch (err) {
    return res.status(500).json({ message: "Error occurred", error: err.message });
  }
};

// ================== Fetch Product Details ==================
export const fetchProductDetails = async (req, res) => {
  const { id } = req.params;
  try {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({ message: "Product not found" });
    }
    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    return res.json(product);
  } catch (err) {
    return res.status(500).json({ message: "Error occurred", error: err.message });
  }
};

// ================== Fetch Categories ==================
export const fetchCategories = async (req, res) => {
  try {
    let admin = await Admin.findOne();
    if (!admin) {
      admin = new Admin({ banner: "", categories: [] });
      await admin.save();
    }
    return res.json(admin.categories || []);
  } catch (err) {
    return res.status(500).json({ message: "Error occurred", error: err.message });
  }
};

// ================== Add Product (Protected Admin) ==================
export const addNewProduct = async (req, res) => {
  const {
    productName,
    productDescription,
    productMainImg,
    productCarousel,
    productSizes,
    productGender,
    productCategory,
    productNewCategory,
    productPrice,
    productDiscount,
    productBrand,
    productStock,
  } = req.body;

  try {
    if (!isAdminUser(req.user)) {
      return res.status(403).json({ message: "Access denied: Admins only" });
    }

    const numericPrice = Number(productPrice);
    const numericDiscount = Number(productDiscount) || 0;
    const numericStock = productStock !== undefined ? Number(productStock) : 25;

    if (
      !productName?.trim() ||
      !Number.isFinite(numericPrice) ||
      numericPrice <= 0
    ) {
      return res.status(400).json({ message: "Valid product name and price are required" });
    }
    if (
      !Number.isFinite(numericDiscount) ||
      numericDiscount < 0 ||
      numericDiscount > 95
    ) {
      return res.status(400).json({ message: "Discount must be between 0 and 95" });
    }
    if (!Number.isFinite(numericStock) || numericStock < 0) {
      return res.status(400).json({ message: "Stock cannot be negative" });
    }

    const resolvedCategory =
      productCategory === "new category" ? productNewCategory?.trim() : productCategory?.trim();

    if (!resolvedCategory) {
      return res.status(400).json({ message: "Product category is required" });
    }

    await ensureCategoryExists(resolvedCategory);

    const cleanedCarousel = Array.isArray(productCarousel)
      ? productCarousel.map((img) => (typeof img === "string" ? img.trim() : "")).filter(Boolean)
      : [];

    const newProduct = new Product({
      title: productName.trim(),
      description: productDescription?.trim() || "",
      mainImg: productMainImg?.trim() || cleanedCarousel[0] || "",
      carousel: cleanedCarousel.length > 0 ? cleanedCarousel : [productMainImg?.trim()].filter(Boolean),
      category: resolvedCategory,
      sizes: Array.isArray(productSizes) ? productSizes : [],
      gender: productGender || "Unisex",
      price: numericPrice,
      discount: numericDiscount,
      brand: productBrand?.trim() || "ShopEZ",
      stock: numericStock,
    });

    await newProduct.save();
    return res.status(201).json({ message: "Product added!!", product: newProduct });
  } catch (err) {
    return res.status(500).json({ message: "Error occurred", error: err.message });
  }
};

// ================== Update Product (Protected Admin) ==================
export const updateProduct = async (req, res) => {
  const { id } = req.params;
  const {
    productName,
    productDescription,
    productMainImg,
    productCarousel,
    productSizes,
    productGender,
    productCategory,
    productNewCategory,
    productPrice,
    productDiscount,
    productBrand,
    productStock,
  } = req.body;

  try {
    if (!isAdminUser(req.user)) {
      return res.status(403).json({ message: "Access denied: Admins only" });
    }

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({ message: "Product not found" });
    }

    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    if (
      productName !== undefined &&
      (!productName?.trim() || productName.trim().length === 0)
    ) {
      return res.status(400).json({ message: "Product name cannot be empty" });
    }
    if (
      productPrice !== undefined &&
      (!Number.isFinite(Number(productPrice)) || Number(productPrice) <= 0)
    ) {
      return res.status(400).json({ message: "Product price must be greater than zero" });
    }
    if (
      productDiscount !== undefined &&
      (!Number.isFinite(Number(productDiscount)) ||
        Number(productDiscount) < 0 ||
        Number(productDiscount) > 95)
    ) {
      return res.status(400).json({ message: "Discount must be between 0 and 95" });
    }
    if (
      productStock !== undefined &&
      (!Number.isFinite(Number(productStock)) || Number(productStock) < 0)
    ) {
      return res.status(400).json({ message: "Stock cannot be negative" });
    }

    const resolvedCategory =
      productCategory === "new category" ? productNewCategory?.trim() : productCategory?.trim();

    if (resolvedCategory) {
      await ensureCategoryExists(resolvedCategory);
      product.category = resolvedCategory;
    }

    const cleanedCarousel = Array.isArray(productCarousel)
      ? productCarousel.map((img) => (typeof img === "string" ? img.trim() : "")).filter(Boolean)
      : product.carousel;

    if (productName !== undefined) product.title = productName.trim();
    if (productDescription !== undefined) product.description = productDescription.trim();
    if (productMainImg !== undefined) product.mainImg = productMainImg.trim();
    product.carousel = cleanedCarousel;
    if (Array.isArray(productSizes)) product.sizes = productSizes;
    if (productGender !== undefined) product.gender = productGender;
    if (productPrice !== undefined) product.price = Number(productPrice);
    if (productDiscount !== undefined) product.discount = Number(productDiscount) || 0;
    if (productBrand !== undefined) product.brand = productBrand.trim() || "ShopEZ";
    if (productStock !== undefined) product.stock = Number(productStock);

    await product.save();
    return res.json({ message: "Product updated!!", product });
  } catch (err) {
    return res.status(500).json({ message: "Error occurred", error: err.message });
  }
};

// ================== Delete Product (Protected Admin) ==================
export const deleteProduct = async (req, res) => {
  const { id } = req.params;
  try {
    if (!isAdminUser(req.user)) {
      return res.status(403).json({ message: "Access denied: Admins only" });
    }
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({ message: "Product not found" });
    }
    const deleted = await Product.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ message: "Product not found" });
    }
    return res.json({ message: "Product deleted successfully" });
  } catch (err) {
    return res.status(500).json({ message: "Error occurred", error: err.message });
  }
};

export const buyProduct = async (req, res) => {
  return res.status(410).json({ message: "Use /api/orders/buy-product instead" });
};
