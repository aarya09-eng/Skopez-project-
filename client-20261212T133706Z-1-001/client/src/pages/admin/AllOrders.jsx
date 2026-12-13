import React, { useContext, useEffect, useMemo, useState } from "react";
import "../../styles/AllOrders.css";
import { GeneralContext } from "../../context/GeneralContext";
import axios, {
  API_BASE_URL,
  formatCurrency,
  getDiscountedPrice,
  handleImageError,
} from "../../utils/api";

const AllOrders = () => {
  const { showToast } = useContext(GeneralContext);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusSelections, setStatusSelections] = useState({});
  const [filterTab, setFilterTab] = useState("all");

  const fetchOrders = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/orders/fetch-orders`);
      const list = Array.isArray(response.data) ? response.data : [];
      setOrders(list);
    } catch (err) {
      console.error("Fetch orders error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const cancelOrder = async (orderId) => {
    try {
      const { data } = await axios.put(`${API_BASE_URL}/api/orders/cancel-order`, {
        orderId,
      });
      showToast(data.message || "Order cancelled", "info");
      await fetchOrders();
    } catch (err) {
      showToast(err.response?.data?.message || "Order cancellation failed", "error");
    }
  };

  const updateOrderStatus = async (id) => {
    const newStatus = statusSelections[id];
    if (!newStatus) {
      showToast("Please select a status first", "error");
      return;
    }

    try {
      await axios.put(`${API_BASE_URL}/api/orders/update-order-status`, {
        id,
        updateStatus: newStatus,
      });
      showToast(`Order marked as ${newStatus}`, "success");
      await fetchOrders();
    } catch (err) {
      showToast(err.response?.data?.message || "Order update failed", "error");
    }
  };

  const filteredOrders = useMemo(() => {
    if (filterTab === "all") return orders;
    return orders.filter(
      (o) => (o.orderStatus || "").toLowerCase() === filterTab
    );
  }, [orders, filterTab]);

  return (
    <div className="all-orders-page">
      <div className="all-orders-shell">
        <div className="all-orders-header">
          <div>
            <span>Fulfillment Center</span>
            <h3>All Orders ({filteredOrders.length})</h3>
          </div>

          <div className="admin-filter-tabs">
            {[
              { key: "all", label: "All" },
              { key: "order placed", label: "Order placed" },
              { key: "in-transit", label: "In-transit" },
              { key: "delivered", label: "Delivered" },
              { key: "cancelled", label: "Cancelled" },
            ].map((t) => (
              <button
                type="button"
                key={t.key}
                className={filterTab === t.key ? "active" : ""}
                onClick={() => setFilterTab(t.key)}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="admin-list-empty">Loading orders...</div>
        ) : filteredOrders.length === 0 ? (
          <div className="admin-list-empty">No orders in this view.</div>
        ) : (
          <div className="all-orders">
            {filteredOrders.map((order) => {
              const statusLower = (order.orderStatus || "").toLowerCase();
              const isFinalized =
                statusLower === "delivered" || statusLower === "cancelled";
              const lineTotal =
                getDiscountedPrice(order.price, order.discount) *
                (Number(order.quantity) || 1);

              return (
                <article className="all-orders-order" key={order._id}>
                  <img
                    src={order.mainImg}
                    alt={order.title}
                    onError={handleImageError}
                  />
                  <div className="all-orders-order-data">
                    <div className="admin-order-top">
                      <div>
                        <h4>{order.title}</h4>
                        <p>{order.description}</p>
                      </div>
                      <span className={`admin-status-badge admin-status--${statusLower.replace(/\s+/g, "-")}`}>
                        {order.orderStatus}
                      </span>
                    </div>

                    <div className="admin-order-grid tabular-nums">
                      <span>
                        <b>Option:</b> {order.size || "Standard"}
                      </span>
                      <span>
                        <b>Qty:</b> {order.quantity}
                      </span>
                      <span>
                        <b>Total:</b> {formatCurrency(lineTotal)}
                      </span>
                      <span>
                        <b>Payment:</b> {(order.paymentMethod || "").toUpperCase()}
                      </span>
                      <span>
                        <b>Customer:</b> {order.name} ({order.mobile})
                      </span>
                      <span>
                        <b>Email:</b> {order.email}
                      </span>
                      <span>
                        <b>Address:</b> {order.address}, {order.pincode}
                      </span>
                      <span>
                        <b>Ordered:</b>{" "}
                        {order.orderDate ? String(order.orderDate).slice(0, 10) : "—"}
                      </span>
                    </div>

                    {!isFinalized && (
                      <div className="admin-order-actions">
                        <select
                          value={statusSelections[order._id] || ""}
                          onChange={(e) =>
                            setStatusSelections((prev) => ({
                              ...prev,
                              [order._id]: e.target.value,
                            }))
                          }
                        >
                          <option value="" disabled>
                            Change status...
                          </option>
                          <option value="Order placed">Order placed</option>
                          <option value="In-transit">In-transit</option>
                          <option value="Delivered">Delivered</option>
                        </select>
                        <button
                          type="button"
                          className="btn-admin-update"
                          onClick={() => updateOrderStatus(order._id)}
                        >
                          Update Status
                        </button>
                        <button
                          type="button"
                          className="btn-admin-cancel"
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
      </div>
    </div>
  );
};

export default AllOrders;
