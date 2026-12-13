import React, { useContext, useEffect, useState } from "react";
import "../../styles/Admin.css";
import { useNavigate } from "react-router-dom";
import {
  BsPeople,
  BsBoxSeam,
  BsReceipt,
  BsCurrencyRupee,
  BsPlusCircle,
  BsImage,
  BsArrowRight,
  BsTags,
  BsPencilSquare,
  BsTrash,
  BsCheck2,
  BsX,
} from "react-icons/bs";
import { GeneralContext } from "../../context/GeneralContext";
import axios, {
  API_BASE_URL,
  formatCurrency,
  getDiscountedPrice,
  handleImageError,
} from "../../utils/api";

const Admin = () => {
  const navigate = useNavigate();
  const { showToast } = useContext(GeneralContext);

  const [userCount, setUserCount] = useState(0);
  const [productCount, setProductCount] = useState(0);
  const [ordersCount, setOrdersCount] = useState(0);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [recentOrders, setRecentOrders] = useState([]);

  const [currentBanner, setCurrentBanner] = useState("");
  const [banner, setBanner] = useState("");
  const [updatingBanner, setUpdatingBanner] = useState(false);
  const [categories, setCategories] = useState([]);
  const [newCategory, setNewCategory] = useState("");
  const [renamingCategory, setRenamingCategory] = useState("");
  const [renamedCategory, setRenamedCategory] = useState("");
  const [updatingCategory, setUpdatingCategory] = useState(false);

  const fetchDashboardData = async () => {
    try {
      const [usersRes, prodRes, ordersRes, bannerRes, categoriesRes] =
        await Promise.all([
        axios.get(`${API_BASE_URL}/api/users/fetch-users`),
        axios.get(`${API_BASE_URL}/api/products/fetch-products`),
        axios.get(`${API_BASE_URL}/api/orders/fetch-orders`),
        axios.get(`${API_BASE_URL}/api/banners`),
        axios.get(`${API_BASE_URL}/api/products/fetch-categories`),
      ]);

      const users = Array.isArray(usersRes.data) ? usersRes.data : [];
      const products = Array.isArray(prodRes.data) ? prodRes.data : [];
      const orders = Array.isArray(ordersRes.data) ? ordersRes.data : [];

      setUserCount(users.filter((u) => u.usertype !== "admin").length);
      setProductCount(products.length);
      setOrdersCount(orders.length);

      const revenue = orders
        .filter((o) => (o.orderStatus || "").toLowerCase() !== "cancelled")
        .reduce(
          (sum, o) =>
            sum +
            getDiscountedPrice(o.price, o.discount) * (Number(o.quantity) || 1),
          0
        );
      setTotalRevenue(revenue);
      setRecentOrders(orders.slice(0, 5));

      const fetchedBanner = typeof bannerRes.data === "string" ? bannerRes.data : "";
      setCurrentBanner(fetchedBanner);
      setBanner(fetchedBanner);
      setCategories(
        Array.isArray(categoriesRes.data) ? categoriesRes.data : []
      );
    } catch (err) {
      console.error("Admin dashboard fetch error:", err);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const updateBanner = async (e) => {
    e.preventDefault();
    if (!banner.trim()) {
      showToast("Please enter a banner image URL", "error");
      return;
    }

    setUpdatingBanner(true);
    try {
      await axios.post(`${API_BASE_URL}/api/admin/update-banner`, {
        banner: banner.trim(),
      });
      setCurrentBanner(banner.trim());
      showToast("Storefront hero banner updated!", "success");
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to update banner", "error");
    } finally {
      setUpdatingBanner(false);
    }
  };

  const addCategory = async (e) => {
    e.preventDefault();
    const category = newCategory.trim();
    if (!category) return;

    setUpdatingCategory(true);
    try {
      const res = await axios.post(`${API_BASE_URL}/api/admin/add-category`, {
        category,
      });
      setCategories(res.data.categories || []);
      setNewCategory("");
      showToast("Category added", "success");
    } catch (err) {
      showToast(err.response?.data?.message || "Could not add category", "error");
    } finally {
      setUpdatingCategory(false);
    }
  };

  const renameCategory = async (oldCategory) => {
    const newName = renamedCategory.trim();
    if (!newName) return;

    setUpdatingCategory(true);
    try {
      const res = await axios.put(`${API_BASE_URL}/api/admin/update-category`, {
        oldCategory,
        newCategory: newName,
      });
      setCategories(res.data.categories || []);
      setRenamingCategory("");
      setRenamedCategory("");
      showToast("Category updated and products reassigned", "success");
    } catch (err) {
      showToast(err.response?.data?.message || "Could not rename category", "error");
    } finally {
      setUpdatingCategory(false);
    }
  };

  const deleteCategory = async (category) => {
    if (!window.confirm(`Delete category "${category}"?`)) return;

    setUpdatingCategory(true);
    try {
      const res = await axios.delete(
        `${API_BASE_URL}/api/admin/delete-category/${encodeURIComponent(category)}`
      );
      setCategories(res.data.categories || []);
      showToast("Category deleted", "info");
    } catch (err) {
      showToast(err.response?.data?.message || "Could not delete category", "error");
    } finally {
      setUpdatingCategory(false);
    }
  };

  return (
    <div className="admin-page">
      <div className="admin-shell">
        <div className="admin-header">
          <div>
            <span>Executive Overview</span>
            <h2>Store Operations</h2>
          </div>
          <button
            type="button"
            className="admin-primary-cta"
            onClick={() => navigate("/new-product")}
          >
            <BsPlusCircle /> Add New Product
          </button>
        </div>

        <div className="admin-kpi-grid">
          <div className="admin-home-card" onClick={() => navigate("/all-users")}>
            <div className="kpi-top">
              <span className="kpi-icon kpi-icon--blue">
                <BsPeople />
              </span>
              <span className="kpi-link">
                View <BsArrowRight />
              </span>
            </div>
            <h5>Total Customers</h5>
            <p className="tabular-nums">{userCount}</p>
          </div>

          <div className="admin-home-card" onClick={() => navigate("/all-products")}>
            <div className="kpi-top">
              <span className="kpi-icon kpi-icon--indigo">
                <BsBoxSeam />
              </span>
              <span className="kpi-link">
                Manage <BsArrowRight />
              </span>
            </div>
            <h5>Active Products</h5>
            <p className="tabular-nums">{productCount}</p>
          </div>

          <div className="admin-home-card" onClick={() => navigate("/all-orders")}>
            <div className="kpi-top">
              <span className="kpi-icon kpi-icon--amber">
                <BsReceipt />
              </span>
              <span className="kpi-link">
                Orders <BsArrowRight />
              </span>
            </div>
            <h5>Total Orders</h5>
            <p className="tabular-nums">{ordersCount}</p>
          </div>

          <div className="admin-home-card" onClick={() => navigate("/all-orders")}>
            <div className="kpi-top">
              <span className="kpi-icon kpi-icon--emerald">
                <BsCurrencyRupee />
              </span>
              <span className="kpi-link">Net</span>
            </div>
            <h5>Gross Revenue</h5>
            <p className="tabular-nums">{formatCurrency(totalRevenue)}</p>
          </div>
        </div>

        <div className="admin-workspace-grid">
          <section className="admin-panel">
            <div className="admin-panel__head">
              <h4>
                <BsImage /> Storefront Hero Banner
              </h4>
              <span>Appears on Home page</span>
            </div>

            {currentBanner && (
              <div className="banner-preview-box">
                <img
                  src={currentBanner}
                  alt="Current hero banner"
                  onError={handleImageError}
                />
              </div>
            )}

            <form className="banner-form" onSubmit={updateBanner}>
              <label htmlFor="adminBannerUrl">Banner Image URL</label>
              <div className="banner-input-row">
                <input
                  id="adminBannerUrl"
                  type="url"
                  value={banner}
                  onChange={(e) => setBanner(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  required
                />
                <button type="submit" disabled={updatingBanner}>
                  {updatingBanner ? "Updating..." : "Update Banner"}
                </button>
              </div>
            </form>
          </section>

          <section className="admin-panel">
            <div className="admin-panel__head">
              <h4>Recent Orders</h4>
              <button
                type="button"
                className="panel-link-btn"
                onClick={() => navigate("/all-orders")}
              >
                All Orders <BsArrowRight />
              </button>
            </div>

            {recentOrders.length === 0 ? (
              <div className="admin-empty-mini">No customer orders placed yet.</div>
            ) : (
              <div className="recent-orders-list">
                {recentOrders.map((order) => (
                  <div className="recent-order-row" key={order._id}>
                    <img
                      src={order.mainImg}
                      alt={order.title}
                      onError={handleImageError}
                    />
                    <div className="recent-order-row__info">
                      <strong>{order.title}</strong>
                      <span>
                        {order.name} · Qty {order.quantity}
                      </span>
                    </div>
                    <div className="recent-order-row__right">
                      <span className="tabular-nums">
                        {formatCurrency(
                          getDiscountedPrice(order.price, order.discount) *
                            (Number(order.quantity) || 1)
                        )}
                      </span>
                      <small>{order.orderStatus}</small>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        <section className="admin-panel admin-category-panel">
          <div className="admin-panel__head">
            <h4>
              <BsTags /> Category Management
            </h4>
            <span>Used by storefront filters and product forms</span>
          </div>

          <form className="category-add-form" onSubmit={addCategory}>
            <input
              type="text"
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              placeholder="New category name"
              required
            />
            <button type="submit" disabled={updatingCategory}>
              Add Category
            </button>
          </form>

          {categories.length === 0 ? (
            <div className="admin-empty-mini">No categories configured.</div>
          ) : (
            <div className="category-management-list">
              {categories.map((category) => (
                <div className="category-management-row" key={category}>
                  {renamingCategory === category ? (
                    <>
                      <input
                        type="text"
                        value={renamedCategory}
                        onChange={(e) => setRenamedCategory(e.target.value)}
                        autoFocus
                      />
                      <button
                        type="button"
                        className="category-save-btn"
                        disabled={updatingCategory}
                        onClick={() => renameCategory(category)}
                        aria-label={`Save ${category}`}
                      >
                        <BsCheck2 />
                      </button>
                      <button
                        type="button"
                        className="category-icon-btn"
                        onClick={() => {
                          setRenamingCategory("");
                          setRenamedCategory("");
                        }}
                        aria-label="Cancel rename"
                      >
                        <BsX />
                      </button>
                    </>
                  ) : (
                    <>
                      <span>{category}</span>
                      <button
                        type="button"
                        className="category-icon-btn"
                        onClick={() => {
                          setRenamingCategory(category);
                          setRenamedCategory(category);
                        }}
                        aria-label={`Rename ${category}`}
                      >
                        <BsPencilSquare />
                      </button>
                      <button
                        type="button"
                        className="category-icon-btn category-icon-btn--danger"
                        onClick={() => deleteCategory(category)}
                        aria-label={`Delete ${category}`}
                      >
                        <BsTrash />
                      </button>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default Admin;
