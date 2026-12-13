import jwt from "jsonwebtoken";
import { User } from "../models/Schema.js";

export const isAdminUser = (user) => {
  return Boolean(user && typeof user.usertype === "string" && user.usertype.toLowerCase() === "admin");
};

export const protect = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Not authorized, no token provided" });
  }

  try {
    const token = authHeader.split(" ")[1];
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      return res.status(500).json({ message: "Authentication is not configured" });
    }
    const decoded = jwt.verify(token, secret);

    const user = await User.findById(decoded.id).select("-password");
    if (!user) {
      return res.status(401).json({ message: "Not authorized, user not found" });
    }

    req.user = user;
    return next();
  } catch (error) {
    return res.status(401).json({ message: "Not authorized, token invalid" });
  }
};

export const adminOnly = (req, res, next) => {
  if (isAdminUser(req.user)) {
    return next();
  }
  return res.status(403).json({ message: "Access denied. Admins only." });
};
