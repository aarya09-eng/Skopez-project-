import axios from "axios";

export const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:6001";

// Configure default axios interceptor once
let interceptorRegistered = false;
if (!interceptorRegistered) {
  axios.interceptors.request.use((config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });
  interceptorRegistered = true;
}

export const FALLBACK_PRODUCT_IMG =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600">
      <defs>
        <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#EEF2FF"/>
          <stop offset="100%" stop-color="#E2E8F0"/>
        </linearGradient>
      </defs>
      <rect width="600" height="600" fill="url(#g)"/>
      <rect x="210" y="190" width="180" height="160" rx="20" fill="#CBD5E1"/>
      <circle cx="265" cy="245" r="20" fill="#94A3B8"/>
      <path d="M225 330 L280 275 L320 310 L345 288 L375 330 Z" fill="#64748B"/>
      <text x="300" y="395" font-family="system-ui, sans-serif" font-size="22" font-weight="600" fill="#475569" text-anchor="middle">ShopEZ Product</text>
    </svg>`
  );

export const handleImageError = (e) => {
  if (e.currentTarget.dataset.fallbackApplied) return;
  e.currentTarget.dataset.fallbackApplied = "true";
  e.currentTarget.src = FALLBACK_PRODUCT_IMG;
};

export const getDiscountedPrice = (price = 0, discount = 0) => {
  const numericPrice = Number(price) || 0;
  const numericDiscount = Number(discount) || 0;
  return Math.round(numericPrice - (numericPrice * numericDiscount) / 100);
};

export const formatCurrency = (amount = 0) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Math.round(Number(amount) || 0));
};

export default axios;
