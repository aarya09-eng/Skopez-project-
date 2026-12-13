import React, { createContext, useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios, { API_BASE_URL } from "../utils/api";

export const GeneralContext = createContext();

const readStoredUser = () => {
  const token = localStorage.getItem("token");
  const userId = localStorage.getItem("userId");
  const usertype = localStorage.getItem("userType");
  const username = localStorage.getItem("username");
  const email = localStorage.getItem("email");

  if (!token || !userId) return null;
  return {
    _id: userId,
    usertype: usertype || "customer",
    username: username || "",
    email: email || "",
    mobile: localStorage.getItem("mobile") || "",
    address: localStorage.getItem("address") || "",
    pincode: localStorage.getItem("pincode") || "",
  };
};

const GeneralContextProvider = ({ children }) => {
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [usertype, setUsertype] = useState("customer");

  const [currentUser, setCurrentUser] = useState(readStoredUser);
  const [productSearch, setProductSearch] = useState("");
  const [cartCount, setCartCount] = useState(0);
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = "info") => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const fetchCartCount = useCallback(async () => {
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("userType");
    if (!token || role === "admin") {
      setCartCount(0);
      return;
    }
    try {
      const response = await axios.get(`${API_BASE_URL}/api/cart/fetch-cart`);
      const items = Array.isArray(response.data) ? response.data : [];
      const totalQty = items.reduce(
        (sum, item) => sum + (parseInt(item.quantity, 10) || 1),
        0
      );
      setCartCount(totalQty);
    } catch (err) {
      if (err.response?.status === 401) {
        setCartCount(0);
      }
    }
  }, []);

  useEffect(() => {
    fetchCartCount();
  }, [fetchCartCount, currentUser]);

  const handleSearch = (queryText) => {
    const target = typeof queryText === "string" ? queryText : productSearch;
    setProductSearch(target);
    navigate("/");
    setTimeout(() => {
      const el = document.getElementById("products-body");
      if (el) el.scrollIntoView({ behavior: "smooth" });
    }, 80);
  };

  const persistAuthSession = (data) => {
    const normalizedType =
      data.usertype?.toLowerCase() === "admin" ? "admin" : "customer";
    localStorage.setItem("token", data.token);
    localStorage.setItem("userId", data._id);
    localStorage.setItem("userType", normalizedType);
    localStorage.setItem("username", data.username || "");
    localStorage.setItem("email", data.email || "");
    localStorage.setItem("mobile", data.mobile || "");
    localStorage.setItem("address", data.address || "");
    localStorage.setItem("pincode", data.pincode || "");

    setCurrentUser({
      _id: data._id,
      usertype: normalizedType,
      username: data.username || "",
      email: data.email || "",
      mobile: data.mobile || "",
      address: data.address || "",
      pincode: data.pincode || "",
    });
    return normalizedType;
  };

  const login = async (overrideCreds) => {
    const loginEmail = (overrideCreds?.email ?? email).trim();
    const loginPassword = overrideCreds?.password ?? password;

    if (!loginEmail || !loginPassword) {
      showToast("Email and password are required", "error");
      return false;
    }

    try {
      const res = await axios.post(`${API_BASE_URL}/api/users/login`, {
        email: loginEmail,
        password: loginPassword,
      });

      const role = persistAuthSession(res.data);
      showToast(`Welcome back, ${res.data.username}!`, "success");

      if (role === "admin") {
        navigate("/admin");
      } else {
        navigate("/");
      }
      return true;
    } catch (err) {
      const msg = err.response?.data?.message || "Invalid email or password";
      showToast(msg, "error");
      return false;
    }
  };

  const register = async (overrideInputs) => {
    const regUsername = (overrideInputs?.username ?? username).trim();
    const regEmail = (overrideInputs?.email ?? email).trim();
    const regPassword = overrideInputs?.password ?? password;
    const regUsertype = overrideInputs?.usertype ?? usertype;
    const regAdminSecret = overrideInputs?.adminSecret;

    if (!regUsername || !regEmail || !regPassword || !regUsertype) {
      showToast("Please complete all registration fields", "error");
      return false;
    }
    if (regPassword.length < 6) {
      showToast("Password must be at least 6 characters", "error");
      return false;
    }

    try {
      const res = await axios.post(`${API_BASE_URL}/api/users/register`, {
        username: regUsername,
        email: regEmail,
        usertype: regUsertype,
        password: regPassword,
        adminSecret: regAdminSecret,
      });

      const role = persistAuthSession(res.data);
      showToast("Account created! Welcome to ShopEZ.", "success");

      if (role === "admin") {
        navigate("/admin");
      } else {
        navigate("/");
      }
      return true;
    } catch (err) {
      const msg = err.response?.data?.message || "Registration failed";
      showToast(msg, "error");
      return false;
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userId");
    localStorage.removeItem("userType");
    localStorage.removeItem("username");
    localStorage.removeItem("email");
    localStorage.removeItem("mobile");
    localStorage.removeItem("address");
    localStorage.removeItem("pincode");
    setCurrentUser(null);
    setCartCount(0);
    showToast("You have been signed out", "info");
    navigate("/");
  };

  return (
    <GeneralContext.Provider
      value={{
        login,
        register,
        logout,
        currentUser,
        setCurrentUser,
        username,
        setUsername,
        email,
        setEmail,
        password,
        setPassword,
        usertype,
        setUsertype,
        productSearch,
        setProductSearch,
        handleSearch,
        cartCount,
        setCartCount,
        fetchCartCount,
        showToast,
      }}
    >
      {children}

      {toasts.length > 0 && (
        <div className="shopez-toast-stack" role="status" aria-live="polite">
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className={`shopez-toast shopez-toast--${toast.type}`}
            >
              <span className="shopez-toast__dot" />
              <span className="shopez-toast__msg">{toast.message}</span>
              <button
                type="button"
                className="shopez-toast__close"
                onClick={() => dismissToast(toast.id)}
                aria-label="Dismiss notification"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}
    </GeneralContext.Provider>
  );
};

export default GeneralContextProvider;
