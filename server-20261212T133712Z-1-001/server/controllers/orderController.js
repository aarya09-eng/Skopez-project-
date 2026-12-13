import { Orders, Cart } from "../models/Schema.js";
import { isAdminUser } from "../middleware/authMiddleware.js";

const ALLOWED_ORDER_STATUSES = [
  "Order placed",
  "In-transit",
  "Delivered",
  "Cancelled",
];

const getEstimatedDeliveryDate = () => {
  const delivery = new Date();
  delivery.setDate(delivery.getDate() + 5);
  return delivery.toISOString();
};

// Fetch logged-in user's orders (Admins fetch all)
export const fetchOrders = async (req, res) => {
  try {
    const query = isAdminUser(req.user) ? {} : { userId: String(req.user._id) };
    const orders = await Orders.find(query).sort({ createdAt: -1 });
    return res.json(orders);
  } catch (err) {
    return res.status(500).json({ message: "Error occurred", error: err.message });
  }
};

// Buy single product directly
export const buyProduct = async (req, res) => {
  const {
    name,
    email,
    mobile,
    address,
    pincode,
    title,
    description,
    mainImg,
    size,
    quantity,
    price,
    discount,
    paymentMethod,
    orderDate,
  } = req.body;

  try {
    if (!name?.trim() || !email?.trim() || !mobile?.trim() || !address?.trim() || !pincode?.trim() || !paymentMethod?.trim()) {
      return res.status(400).json({ message: "Please complete all shipping and payment details" });
    }
    if (
      !title?.trim() ||
      !Number.isFinite(Number(price)) ||
      Number(price) <= 0
    ) {
      return res.status(400).json({ message: "A valid product and price are required" });
    }

    const quantityValue = Number(quantity);
    if (!Number.isInteger(quantityValue) || quantityValue < 1) {
      return res.status(400).json({ message: "Quantity must be a positive whole number" });
    }

    const newOrder = new Orders({
      userId: String(req.user._id),
      name: name.trim(),
      email: email.trim(),
      mobile: mobile.trim(),
      address: address.trim(),
      pincode: pincode.trim(),
      title,
      description: description || "",
      mainImg: mainImg || "",
      size: size || "Standard",
      quantity: quantityValue,
      price: Number(price),
      discount: Number(discount) || 0,
      paymentMethod,
      orderDate: orderDate || new Date().toISOString(),
      deliveryDate: getEstimatedDeliveryDate(),
      orderStatus: "Order placed",
    });

    await newOrder.save();
    return res.status(201).json({ message: "Order placed", order: newOrder });
  } catch (err) {
    return res.status(500).json({ message: "Error occurred", error: err.message });
  }
};

// Cancel order (owner or admin)
export const cancelOrder = async (req, res) => {
  const { orderId } = req.body;

  if (!orderId) {
    return res.status(400).json({ message: "Order ID is required" });
  }

  try {
    const order = await Orders.findById(orderId);
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    const isOwner = order.userId === String(req.user._id);
    if (!isOwner && !isAdminUser(req.user)) {
      return res.status(403).json({ message: "Not authorized to cancel this order" });
    }

    if (order.orderStatus?.toLowerCase() === "delivered") {
      return res.status(400).json({ message: "Delivered orders cannot be cancelled" });
    }

    order.orderStatus = "Cancelled";
    await order.save();

    return res.status(200).json({ message: "Order cancelled successfully", order });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Update order status (Admin only)
export const updateOrderStatus = async (req, res) => {
  const { id, updateStatus } = req.body;
  try {
    if (!isAdminUser(req.user)) {
      return res.status(403).json({ message: "Admins only can update order status" });
    }
    if (!id || !updateStatus) {
      return res.status(400).json({ message: "Order ID and new status are required" });
    }
    const normalizedStatus = ALLOWED_ORDER_STATUSES.find(
      (status) => status.toLowerCase() === String(updateStatus).toLowerCase()
    );
    if (!normalizedStatus) {
      return res.status(400).json({ message: "Invalid order status" });
    }

    const order = await Orders.findById(id);
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    order.orderStatus = normalizedStatus;
    await order.save();

    return res.json({ message: "Order status updated", order });
  } catch (err) {
    return res.status(500).json({ message: "Error occurred", error: err.message });
  }
};

// Place order from all cart items
export const placeCartOrder = async (req, res) => {
  const { name, mobile, email, address, pincode, paymentMethod, orderDate } = req.body;

  try {
    if (!name?.trim() || !email?.trim() || !mobile?.trim() || !address?.trim() || !pincode?.trim() || !paymentMethod?.trim()) {
      return res.status(400).json({ message: "Please complete all shipping and payment details" });
    }

    const userId = String(req.user._id);
    const cartItems = await Cart.find({ userId });

    if (cartItems.length === 0) {
      return res.status(400).json({ message: "Your cart is empty" });
    }

    const nowIso = orderDate || new Date().toISOString();
    const deliveryDate = getEstimatedDeliveryDate();

    const createdOrders = await Promise.all(
      cartItems.map(async (item) => {
        const newOrder = new Orders({
          userId,
          name: name.trim(),
          email: email.trim(),
          mobile: mobile.trim(),
          address: address.trim(),
          pincode: pincode.trim(),
          title: item.title,
          description: item.description || "",
          mainImg: item.mainImg || "",
          size: item.size || "Standard",
          quantity: item.quantity || 1,
          price: item.price,
          discount: item.discount || 0,
          paymentMethod,
          orderDate: nowIso,
          deliveryDate,
          orderStatus: "Order placed",
        });

        await newOrder.save();
        return newOrder;
      })
    );

    await Cart.deleteMany({ userId });

    return res.status(201).json({ message: "Order placed", orders: createdOrders });
  } catch (err) {
    return res.status(500).json({ message: "Error occurred", error: err.message });
  }
};
