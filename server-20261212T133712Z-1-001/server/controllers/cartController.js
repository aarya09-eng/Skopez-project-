import { Cart } from "../models/Schema.js";

// Fetch only logged-in user's cart items
export const fetchCartItems = async (req, res) => {
  try {
    const items = await Cart.find({ userId: String(req.user._id) }).sort({ createdAt: -1 });
    return res.json(items);
  } catch (err) {
    return res.status(500).json({ message: "Error occurred", error: err.message });
  }
};

// Add to cart (merges quantity if same item + size already exists)
export const addToCart = async (req, res) => {
  const { productId, title, description, mainImg, size, quantity, price, discount } = req.body;

  try {
    if (!title || price === undefined) {
      return res.status(400).json({ message: "Product title and price are required" });
    }

    const userId = String(req.user._id);
    const normalizedSize = size || "Standard";
    const qtyToAdd = Math.max(1, parseInt(quantity, 10) || 1);

    const existing = await Cart.findOne({
      userId,
      title,
      size: normalizedSize,
    });

    if (existing) {
      existing.quantity = (parseInt(existing.quantity, 10) || 1) + qtyToAdd;
      await existing.save();
      return res.json({ message: "Cart quantity updated", item: existing });
    }

    const item = new Cart({
      userId,
      productId: productId || "",
      title,
      description: description || "",
      mainImg: mainImg || "",
      size: normalizedSize,
      quantity: qtyToAdd,
      price: Number(price),
      discount: Number(discount) || 0,
    });
    await item.save();

    return res.status(201).json({ message: "Added to cart", item });
  } catch (err) {
    return res.status(500).json({ message: "Error occurred", error: err.message });
  }
};

// Increase quantity (only if item belongs to user)
export const increaseCartQuantity = async (req, res) => {
  const { id } = req.body;

  try {
    const item = await Cart.findOne({ _id: id, userId: String(req.user._id) });
    if (!item) {
      return res.status(404).json({ message: "Item not found or not yours" });
    }

    item.quantity = (parseInt(item.quantity, 10) || 1) + 1;
    await item.save();

    return res.json({ message: "Incremented", item });
  } catch (err) {
    return res.status(500).json({ message: "Error occurred", error: err.message });
  }
};

// Decrease quantity (removes if quantity reaches 0)
export const decreaseCartQuantity = async (req, res) => {
  const { id } = req.body;

  try {
    const item = await Cart.findOne({ _id: id, userId: String(req.user._id) });
    if (!item) {
      return res.status(404).json({ message: "Item not found or not yours" });
    }

    const nextQty = (parseInt(item.quantity, 10) || 1) - 1;
    if (nextQty <= 0) {
      await Cart.deleteOne({ _id: item._id });
      return res.json({ message: "Item removed", removed: true });
    }

    item.quantity = nextQty;
    await item.save();

    return res.json({ message: "Decremented", item });
  } catch (err) {
    return res.status(500).json({ message: "Error occurred", error: err.message });
  }
};

// Remove item (only if item belongs to user)
export const removeItemFromCart = async (req, res) => {
  try {
    const item = await Cart.findOneAndDelete({
      _id: req.params.id,
      userId: String(req.user._id),
    });
    if (!item) {
      return res.status(404).json({ message: "Item not found or not yours" });
    }

    return res.json({ message: "Item removed" });
  } catch (err) {
    return res.status(500).json({ message: "Error occurred", error: err.message });
  }
};
