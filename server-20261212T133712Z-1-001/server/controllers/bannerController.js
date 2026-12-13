import { Admin } from "../models/Schema.js";

export const getAllBanners = async (req, res) => {
  try {
    const admin = await Admin.findOne();
    return res.json(admin?.banner || "");
  } catch (err) {
    return res.status(500).json({ message: "Failed to fetch banners", error: err.message });
  }
};
