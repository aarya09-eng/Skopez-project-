import { Admin, Product } from "../models/Schema.js";
import { isAdminUser } from "../middleware/authMiddleware.js";

export const fetchBanner = async (req, res) => {
  try {
    if (!isAdminUser(req.user)) {
      return res.status(403).json({ message: "Access denied. Admins only." });
    }

    const admin = await Admin.findOne();
    return res.json(admin ? admin.banner : "");
  } catch (err) {
    return res.status(500).json({ message: "Error occurred", error: err.message });
  }
};

export const updateBanner = async (req, res) => {
  const { banner } = req.body;
  try {
    if (!isAdminUser(req.user)) {
      return res.status(403).json({ message: "Access denied. Admins only." });
    }

    let admin = await Admin.findOne();
    if (!admin) {
      admin = new Admin({ banner: banner || "", categories: [] });
    } else {
      admin.banner = banner || "";
    }
    await admin.save();

    return res.json({ message: "Banner updated", banner: admin.banner });
  } catch (err) {
    return res.status(500).json({ message: "Error occurred", error: err.message });
  }
};

const normalizeCategory = (category) =>
  typeof category === "string" ? category.trim() : "";

export const addCategory = async (req, res) => {
  try {
    const category = normalizeCategory(req.body.category);
    if (!category) {
      return res.status(400).json({ message: "Category name is required" });
    }

    let admin = await Admin.findOne();
    if (!admin) {
      admin = new Admin({ banner: "", categories: [] });
    }

    const duplicate = admin.categories.some(
      (item) => item.toLowerCase() === category.toLowerCase()
    );
    if (duplicate) {
      return res.status(409).json({ message: "Category already exists" });
    }

    admin.categories.push(category);
    await admin.save();
    return res.status(201).json({ message: "Category added", categories: admin.categories });
  } catch (err) {
    return res.status(500).json({ message: "Failed to add category", error: err.message });
  }
};

export const updateCategory = async (req, res) => {
  try {
    const oldCategory = normalizeCategory(req.body.oldCategory);
    const newCategory = normalizeCategory(req.body.newCategory);
    if (!oldCategory || !newCategory) {
      return res.status(400).json({ message: "Old and new category names are required" });
    }

    const admin = await Admin.findOne();
    if (!admin) {
      return res.status(404).json({ message: "Category not found" });
    }

    const oldIndex = admin.categories.findIndex(
      (item) => item.toLowerCase() === oldCategory.toLowerCase()
    );
    if (oldIndex === -1) {
      return res.status(404).json({ message: "Category not found" });
    }

    const duplicate = admin.categories.some(
      (item, index) =>
        index !== oldIndex && item.toLowerCase() === newCategory.toLowerCase()
    );
    if (duplicate) {
      return res.status(409).json({ message: "A category with this name already exists" });
    }

    admin.categories[oldIndex] = newCategory;
    await Promise.all([
      admin.save(),
      Product.updateMany(
        {
          category: {
            $regex: `^${oldCategory.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
            $options: "i",
          },
        },
        { $set: { category: newCategory } }
      ),
    ]);

    return res.json({ message: "Category updated", categories: admin.categories });
  } catch (err) {
    return res.status(500).json({ message: "Failed to update category", error: err.message });
  }
};

export const deleteCategory = async (req, res) => {
  try {
    const category = normalizeCategory(req.params.category);
    if (!category) {
      return res.status(400).json({ message: "Category name is required" });
    }

    const admin = await Admin.findOne();
    if (!admin) {
      return res.status(404).json({ message: "Category not found" });
    }

    const categoryExists = admin.categories.some(
      (item) => item.toLowerCase() === category.toLowerCase()
    );
    if (!categoryExists) {
      return res.status(404).json({ message: "Category not found" });
    }

    const productCount = await Product.countDocuments({
      category: {
        $regex: `^${category.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
        $options: "i",
      },
    });
    if (productCount > 0) {
      return res.status(409).json({
        message: "Move or delete products in this category before removing it",
      });
    }

    admin.categories = admin.categories.filter(
      (item) => item.toLowerCase() !== category.toLowerCase()
    );
    await admin.save();
    return res.json({ message: "Category deleted", categories: admin.categories });
  } catch (err) {
    return res.status(500).json({ message: "Failed to delete category", error: err.message });
  }
};
