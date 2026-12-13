import React, { useEffect, useMemo, useState } from "react";
import "../../styles/AllUsers.css";
import { BsSearch } from "react-icons/bs";
import axios, {
  API_BASE_URL,
  formatCurrency,
  getDiscountedPrice,
} from "../../utils/api";

const AllUsers = () => {
  const [users, setUsers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUsersData = async () => {
      try {
        const [usersRes, ordersRes] = await Promise.all([
          axios.get(`${API_BASE_URL}/api/users/fetch-users`),
          axios.get(`${API_BASE_URL}/api/orders/fetch-orders`),
        ]);
        const userList = Array.isArray(usersRes.data) ? usersRes.data : [];
        setUsers(userList.filter((u) => u.usertype !== "admin"));
        setOrders(Array.isArray(ordersRes.data) ? ordersRes.data : []);
      } catch (err) {
        console.error("Error fetching users:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchUsersData();
  }, []);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.username?.toLowerCase().includes(q) ||
        u.email?.toLowerCase().includes(q) ||
        u._id?.toLowerCase().includes(q)
    );
  }, [users, search]);

  return (
    <div className="all-users-page">
      <div className="all-users-shell">
        <div className="all-users-header">
          <div>
            <span>Customer Directory</span>
            <h3>Registered Customers ({filteredUsers.length})</h3>
          </div>
          <div className="admin-search-box">
            <BsSearch />
            <input
              type="text"
              placeholder="Search by name, email, or ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <div className="admin-list-empty">Loading customers...</div>
        ) : filteredUsers.length === 0 ? (
          <div className="admin-list-empty">No matching customers found.</div>
        ) : (
          <div className="user-cards">
            {filteredUsers.map((user) => {
              const userOrders = orders.filter((o) => o.userId === user._id);
              const totalSpend = userOrders
                .filter((o) => (o.orderStatus || "").toLowerCase() !== "cancelled")
                .reduce(
                  (sum, o) =>
                    sum +
                    getDiscountedPrice(o.price, o.discount) *
                      (Number(o.quantity) || 1),
                  0
                );

              return (
                <div className="user-card" key={user._id}>
                  <div className="user-card__identity">
                    <div className="user-card__avatar">
                      {(user.username || "C").slice(0, 1).toUpperCase()}
                    </div>
                    <div>
                      <h5>{user.username}</h5>
                      <p>{user.email}</p>
                    </div>
                  </div>

                  <div className="user-card__meta">
                    <div>
                      <span>User ID</span>
                      <p className="mono">{user._id}</p>
                    </div>
                    <div>
                      <span>Orders</span>
                      <p className="tabular-nums">{userOrders.length}</p>
                    </div>
                    <div>
                      <span>Lifetime Spend</span>
                      <p className="tabular-nums">{formatCurrency(totalSpend)}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default AllUsers;
