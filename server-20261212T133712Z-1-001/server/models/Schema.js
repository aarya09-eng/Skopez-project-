import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, trim: true },
    password: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    usertype: { type: String, default: "customer" },
    mobile: { type: String, default: "" },
    address: { type: String, default: "" },
    pincode: { type: String, default: "" },
  },
  { timestamps: true }
);

const adminSchema = new mongoose.Schema({
  banner: { type: String, default: "" },
  categories: { type: Array, default: [] },
});

const productSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    mainImg: { type: String, default: "" },
    carousel: { type: Array, default: [] },
    sizes: { type: Array, default: [] },
    category: { type: String, default: "General" },
    gender: { type: String, default: "Unisex" },
    price: { type: Number, required: true, min: 0 },
    discount: { type: Number, default: 0, min: 0, max: 95 },
    rating: { type: Number, default: 4.4, min: 0, max: 5 },
    ratingCount: { type: Number, default: 48 },
    stock: { type: Number, default: 25, min: 0 },
    brand: { type: String, default: "ShopEZ" },
  },
  { timestamps: true }
);

const orderSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true },
    name: { type: String, required: true },
    email: { type: String, required: true },
    mobile: { type: String, required: true },
    address: { type: String, required: true },
    pincode: { type: String, required: true },
    title: { type: String, required: true },
    description: { type: String, default: "" },
    mainImg: { type: String, default: "" },
    size: { type: String, default: "Standard" },
    quantity: { type: Number, default: 1, min: 1 },
    price: { type: Number, required: true },
    discount: { type: Number, default: 0 },
    paymentMethod: { type: String, required: true },
    orderDate: { type: String },
    deliveryDate: { type: String },
    orderStatus: { type: String, default: "Order placed" },
  },
  { timestamps: true }
);

const cartSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true },
    productId: { type: String, default: "" },
    title: { type: String, required: true },
    description: { type: String, default: "" },
    mainImg: { type: String, default: "" },
    size: { type: String, default: "Standard" },
    quantity: { type: Number, default: 1, min: 1 },
    price: { type: Number, required: true },
    discount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const User = mongoose.model("users", userSchema);
export const Admin = mongoose.model("admin", adminSchema);
export const Product = mongoose.model("products", productSchema);
export const Orders = mongoose.model("orders", orderSchema);
export const Cart = mongoose.model("cart", cartSchema);
