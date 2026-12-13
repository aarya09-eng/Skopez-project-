import React, { useContext, useEffect, useMemo, useState } from "react";
import "../../styles/Profile.css";
import { BsBoxSeam, BsBoxArrowRight, BsPersonBadge, BsCheck2 } from "react-icons/bs";
import Footer from "../../components/Footer";
import { GeneralContext } from "../../context/GeneralContext";
import axios, {
  API_BASE_URL,
  formatCurrency,
  getDiscountedPrice,
  handleImageError,
} from "../../utils/api";

const getStatusClass = (status = "") => {
  const s = status.toLowerCase();
  if (s.includes("deliver")) return "status-pill--delivered";
  if (s.includes("cancel")) return "status-pill--cancelled";
  if (s.includes("transit")) return "status-pill--transit";
  return "status-pill--placed";
};

const Profile = () => {
  const { currentUser, setCurrentUser, logout, showToast } =
    useContext(GeneralContext);

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("all");

  const [editing, setEditing] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [username, setUsername] = useState(currentUser?.username || "");
  const [mobile, setMobile] = useState(currentUser?.mobile || "");
  const [address, setAddress] = useState(currentUser?.address || "");
  const [pincode, setPincode] = useState(currentUser?.pincode || "");

  const fetchOrders = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/api/orders/fetch-orders`);
      setOrders(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error("Failed to fetch orders:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const cancelOrder = async (orderId) => {
    if (!orderId) return;
    try {
      await axios.put(`${API_BASE_URL}/api/orders/cancel-order`, { orderId });
      showToast("Order cancelled", "info");
      setOrders((prev) =>
        prev.map((o) =>
          o._id === orderId ? { ...o, orderStatus: "Cancelled" } : o
        )
      );
    } catch (error) {
      showToast(error.response?.data?.message || "Error cancelling order", "error");
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await axios.put(`${API_BASE_URL}/api/users/profile`, {
        username,
        mobile,
        address,
        pincode,
      });

      localStorage.setItem("username", res.data.username || "");
      localStorage.setItem("mobile", res.data.mobile || "");
      localStorage.setItem("address", res.data.address || "");
      localStorage.setItem("pincode", res.data.pincode || "");

      setCurrentUser((prev) => ({
        ...prev,
        username: res.data.username,
        mobile: res.data.mobile,
        address: res.data.address,
        pincode: res.data.pincode,
      }));
      setEditing(false);
      showToast("Profile & default shipping saved", "success");
    } catch (err) {
      showToast(err.response?.data?.message || "Could not update profile", "error");
    } finally {
      setSavingProfile(false);
    }
  };

  const filteredOrders = useMemo(() => {
    if (statusFilter === "all") return orders;
    if (statusFilter === "active") {
      return orders.filter((o) => {
        const s = (o.orderStatus || "").toLowerCase();
        return s !== "delivered" && s !== "cancelled";
      });
    }
    return orders.filter(
      (o) => (o.orderStatus || "").toLowerCase() === statusFilter
    );
  }, [orders, statusFilter]);

  return (
    <div className="profile-wrapper">
      <div className="profilePage">
        <aside className="profileCard">
          <div className="profileCard__head">
            <div className="profile-avatar">
              {(currentUser?.username || "U").slice(0, 1).toUpperCase()}
            </div>
            <div>
              <h4>{currentUser?.username}</h4>
              <p>{currentUser?.email}</p>
            </div>
          </div>

          <div className="profile-stats tabular-nums">
            <div>
              <span>Total Orders</span>
              <strong>{orders.length}</strong>
            </div>
            <div>
              <span>Active</span>
              <strong>
                {
                  orders.filter((o) => {
                    const s = (o.orderStatus || "").toLowerCase();
                    return s !== "delivered" && s !== "cancelled";
                  }).length
                }
              </strong>
            </div>
          </div>

          {editing ? (
            <form className="profile-edit-form" onSubmit={handleSaveProfile}>
              <label>
                Full Name
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              </label>
              <label>
                Mobile
                <input
                  type="tel"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="10-digit number"
                />
              </label>
              <label>
                Default Address
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Street, City"
                />
              </label>
              <label>
                Pincode
                <input
                  type="text"
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  placeholder="560038"
                />
              </label>
              <div className="profile-edit-actions">
                <button
                  type="button"
                  className="btn-profile-ghost"
                  onClick={() => setEditing(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-profile-save"
                  disabled={savingProfile}
                >
                  <BsCheck2 /> {savingProfile ? "Saving..." : "Save"}
                </button>
              </div>
            </form>
          ) : (
            <div className="profile-saved-info">
              <h6>
                <BsPersonBadge /> Saved Delivery Info
              </h6>
              <p>
                <strong>Phone:</strong> {currentUser?.mobile || "Not set"}
              </p>
              <p>
                <strong>Address:</strong> {currentUser?.address || "Not set"}
              </p>
              <p>
                <strong>Pincode:</strong> {currentUser?.pincode || "Not set"}
              </p>
              <button
                type="button"
                className="btn-profile-edit"
                onClick={() => setEditing(true)}
              >
                Edit Profile &amp; Address
              </button>
            </div>
          )}

          <button type="button" className="btn-profile-logout" onClick={logout}>
            <BsBoxArrowRight /> Sign Out
          </button>
        </aside>

        <section className="profileOrders-container">
          <div className="profileOrders-header">
            <div>
              <h3>
                <BsBoxSeam /> Order History
              </h3>
              <p>Track deliveries, payment methods, and manage active orders</p>
            </div>

            <div className="order-filter-pills">
              {[
                { key: "all", label: "All" },
                { key: "active", label: "Active" },
                { key: "delivered", label: "Delivered" },
                { key: "cancelled", label: "Cancelled" },
              ].map((tab) => (
                <button
                  type="button"
                  key={tab.key}
                  className={statusFilter === tab.key ? "active" : ""}
                  onClick={() => setStatusFilter(tab.key)}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="orders-empty">Loading your orders...</div>
          ) : filteredOrders.length === 0 ? (
            <div className="orders-empty">
              <h5>No orders found</h5>
              <p>Orders you place will appear here with real-time delivery status.</p>
            </div>
          ) : (
            <div className="profileOrders">
              {filteredOrders.map((order) => {
                const totalPaid =
                  getDiscountedPrice(order.price, order.discount) *
                  (Number(order.quantity) || 1);
                const statusLower = (order.orderStatus || "").toLowerCase();
                const canCancel =
                  statusLower === "order placed" || statusLower === "in-transit";

                return (
                  <article className="profileOrder" key={order._id}>
                    <img
                      src={order.mainImg}
                      alt={order.title}
                      onError={handleImageError}
                    />
                    <div className="profileOrder-data">
                      <div className="profileOrder-top">
                        <div>
                          <h4>{order.title}</h4>
                          <p className="profileOrder-desc">{order.description}</p>
                        </div>
                        <span className={`status-pill ${getStatusClass(order.orderStatus)}`}>
                          {order.orderStatus || "Order placed"}
                        </span>
                      </div>

                      <div className="profileOrder-meta tabular-nums">
                        <span>
                          <strong>Option:</strong> {order.size || "Standard"}
                        </span>
                        <span>
                          <strong>Qty:</strong> {order.quantity}
                        </span>
                        <span>
                          <strong>Total:</strong> {formatCurrency(totalPaid)}
                        </span>
                        <span>
                          <strong>Payment:</strong>{" "}
                          {(order.paymentMethod || "").toUpperCase()}
                        </span>
                      </div>

                      <div className="profileOrder-shipping">
                        <span>
                          <strong>Ship to:</strong> {order.address}, {order.pincode}
                        </span>
                        <span>
                          <strong>Ordered:</strong>{" "}
                          {order.orderDate ? String(order.orderDate).slice(0, 10) : "—"}
                        </span>
                        {order.deliveryDate && statusLower !== "cancelled" && (
                          <span>
                            <strong>Est. Delivery:</strong>{" "}
                            {String(order.deliveryDate).slice(0, 10)}
                          </span>
                        )}
                      </div>

                      {canCancel && (
                        <div className="profileOrder-actions">
                          <button
                            type="button"
                            className="btn-cancel-order"
                            onClick={() => cancelOrder(order._id)}
                          >
                            Cancel Order
                          </button>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>

      <Footer />
    </div>
  );
};

export default Profile;
