import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { User } from "../models/Schema.js";
import { isAdminUser } from "../middleware/authMiddleware.js";

const generateToken = (id, usertype) => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET is not configured");
  }
  return jwt.sign({ id, usertype }, secret, { expiresIn: "7d" });
};

export const registerUser = async (req, res) => {
  const { username, email, usertype, password, adminSecret } = req.body;
  try {
    if (!username?.trim() || !email?.trim() || !password) {
      return res.status(400).json({ message: "Username, email, and password are required" });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters" });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(400).json({ message: "An account with this email already exists" });
    }

    const requestedAdmin =
      typeof usertype === "string" && usertype.toLowerCase() === "admin";
    const configuredAdminSecret = process.env.ADMIN_REGISTRATION_SECRET;

    if (
      requestedAdmin &&
      (!configuredAdminSecret ||
        typeof adminSecret !== "string" ||
        adminSecret !== configuredAdminSecret)
    ) {
      return res.status(403).json({
        message: "A valid admin registration secret is required",
      });
    }

    const normalizedType = requestedAdmin ? "admin" : "customer";

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new User({
      username: username.trim(),
      email: normalizedEmail,
      usertype: normalizedType,
      password: hashedPassword,
    });
    const userCreated = await newUser.save();

    const token = generateToken(userCreated._id, userCreated.usertype);

    return res.status(201).json({
      _id: userCreated._id,
      username: userCreated.username,
      email: userCreated.email,
      usertype: userCreated.usertype,
      token,
    });
  } catch (err) {
    return res.status(500).json({ message: "Server Error", error: err.message });
  }
};

export const loginUser = async (req, res) => {
  const { email, password } = req.body;
  try {
    if (!email?.trim() || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({
      email: { $regex: new RegExp(`^${normalizedEmail.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i") },
    });

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const normalizedType = isAdminUser(user) ? "admin" : "customer";
    const token = generateToken(user._id, normalizedType);

    return res.json({
      _id: user._id,
      username: user.username,
      email: user.email,
      usertype: normalizedType,
      mobile: user.mobile || "",
      address: user.address || "",
      pincode: user.pincode || "",
      token,
    });
  } catch (err) {
    return res.status(500).json({ message: "Server Error", error: err.message });
  }
};

export const fetchUsers = async (req, res) => {
  try {
    if (!isAdminUser(req.user)) {
      return res.status(403).json({ message: "Access denied. Admins only." });
    }
    const users = await User.find().select("-password").sort({ createdAt: -1 });
    return res.json(users);
  } catch (err) {
    return res.status(500).json({ message: "Error occurred", error: err.message });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const { username, mobile, address, pincode } = req.body;
    const user = await User.findById(req.user._id).select("-password");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (username?.trim()) user.username = username.trim();
    if (mobile !== undefined) user.mobile = mobile.trim();
    if (address !== undefined) user.address = address.trim();
    if (pincode !== undefined) user.pincode = pincode.trim();

    await user.save();
    return res.json({
      _id: user._id,
      username: user.username,
      email: user.email,
      usertype: isAdminUser(user) ? "admin" : "customer",
      mobile: user.mobile,
      address: user.address,
      pincode: user.pincode,
    });
  } catch (err) {
    return res.status(500).json({ message: "Failed to update profile", error: err.message });
  }
};
