import React, { useCallback, useContext, useEffect, useMemo, useState } from "react";
import "../../styles/Cart.css";
import { useNavigate } from "react-router-dom";
import { BsTrash, BsBagCheck, BsArrowLeft, BsX } from "react-icons/bs";
import Footer from "../../components/Footer";
import { GeneralContext } from "../../context/GeneralContext";
import axios, {
  API_BASE_URL,
  formatCurrency,
  getDiscountedPrice,
  handleImageError,
} from "../../utils/api";

const Cart = () => {
  const { currentUser, setCartCount, fetchCartCount, showToast } =
    useContext(GeneralContext);
  const navigate = useNavigate();

  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);
  const [placingOrder, setPlacingOrder] = useState(false);

  const [name, setName] = useState(currentUser?.username || "");
  const [mobile, setMobile] = useState(currentUser?.mobile || "");
  const [email, setEmail] = useState(currentUser?.email || "");
  const [address, setAddress] = useState(currentUser?.address || "");
  const [pincode, setPincode] = useState(currentUser?.pincode || "");
  const [paymentMethod, setPaymentMethod] = useState("upi");

  const fetchCart = useCallback(async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/cart/fetch-cart`);
      const items = Array.isArray(response.data) ? response.data : [];
      setCartItems(items);
      const count = items.reduce(
        (acc, item) => acc + (parseInt(item.quantity, 10) || 1),
        0
      );
      setCartCount(count);
    } catch (error) {
      console.error("Error fetching cart:", error);
      setCartItems([]);
    } finally {
      setLoading(false);
    }
  }, [setCartCount]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const updateQuantity = async (itemId, action) => {
    const endpoint =
      action === "inc"
        ? `${API_BASE_URL}/api/cart/increase-cart-quantity`
        : `${API_BASE_URL}/api/cart/decrease-cart-quantity`;

    try {
      await axios.put(endpoint, { id: itemId });
      await fetchCart();
    } catch (err) {
      showToast("Failed to update quantity", "error");
    }
  };

  const removeItem = async (itemId) => {
    try {
      await axios.delete(`${API_BASE_URL}/api/cart/remove-item/${itemId}`);
      showToast("Item removed from cart", "info");
      await fetchCart();
    } catch (error) {
      showToast("Could not remove item", "error");
    }
  };

  const { totalMRP, totalDiscount, subtotal, deliveryCharges, finalTotal } =
    useMemo(() => {
      const mrp = cartItems.reduce(
        (sum, item) => sum + (Number(item.price) || 0) * (Number(item.quantity) || 1),
        0
      );
      const afterDisc = cartItems.reduce(
        (sum, item) =>
          sum +
          getDiscountedPrice(item.price, item.discount) *
            (Number(item.quantity) || 1),
        0
      );
      const disc = Math.max(0, mrp - afterDisc);
      const delivery = cartItems.length === 0 || afterDisc >= 1000 ? 0 : 50;
      return {
        totalMRP: mrp,
        totalDiscount: disc,
        subtotal: afterDisc,
        deliveryCharges: delivery,
        finalTotal: afterDisc + delivery,
      };
    }, [cartItems]);

  const openCheckout = () => {
    setName((prev) => prev || currentUser?.username || "");
    setEmail((prev) => prev || currentUser?.email || "");
    setMobile((prev) => prev || currentUser?.mobile || "");
    setAddress((prev) => prev || currentUser?.address || "");
    setPincode((prev) => prev || currentUser?.pincode || "");
    setShowCheckoutModal(true);
  };

  const placeOrder = async (e) => {
    e.preventDefault();
    if (cartItems.length === 0) return;

    if (!name.trim() || !mobile.trim() || !email.trim() || !address.trim() || !pincode.trim() || !paymentMethod) {
      showToast("Please complete all delivery and payment fields", "error");
      return;
    }

    setPlacingOrder(true);
    try {
      await axios.post(`${API_BASE_URL}/api/orders/place-cart-order`, {
        name: name.trim(),
        mobile: mobile.trim(),
        email: email.trim(),
        address: address.trim(),
        pincode: pincode.trim(),
        paymentMethod,
        orderDate: new Date().toISOString(),
      });

      setShowCheckoutModal(false);
      await fetchCartCount();
      showToast("Order placed! Track it in your profile.", "success");
      navigate("/profile");
    } catch (error) {
      showToast(error.response?.data?.message || "Order failed", "error");
    } finally {
      setPlacingOrder(false);
    }
  };

  if (loading) {
    return (
      <div className="cart-shell">
        <div className="cart-empty-card">Loading your shopping cart...</div>
      </div>
    );
  }

  return (
    <div className="cart-wrapper">
      <div className="cart-shell">
        <div className="cart-header">
          <div>
            <h2>Shopping Cart</h2>
            <p className="tabular-nums">
              {cartItems.length} {cartItems.length === 1 ? "line item" : "line items"} in your bag
            </p>
          </div>
          <button
            type="button"
            className="cart-continue-btn"
            onClick={() => navigate("/")}
          >
            <BsArrowLeft /> Continue Shopping
          </button>
        </div>

        {cartItems.length === 0 ? (
          <div className="cart-empty-card">
            <h4>Your cart is currently empty</h4>
            <p>Explore our catalog and flash deals to add products to your bag.</p>
            <button type="button" className="btn-shop-now" onClick={() => navigate("/")}>
              Explore Storefront
            </button>
          </div>
        ) : (
          <div className="cartPage">
            <div className="cartContents">
              {cartItems.map((item) => {
                const unitPrice = getDiscountedPrice(item.price, item.discount);
                const lineTotal = unitPrice * (Number(item.quantity) || 1);
                return (
                  <div className="cartItem" key={item._id}>
                    <img
                      src={item.mainImg}
                      alt={item.title}
                      onError={handleImageError}
                      onClick={() =>
                        item.productId && navigate(`/product/${item.productId}`)
                      }
                      style={{ cursor: item.productId ? "pointer" : "default" }}
                    />
                    <div className="cartItem-data">
                      <div className="cartItem-top">
                        <div>
                          <h4>{item.title}</h4>
                          <p>{item.description}</p>
                        </div>
                        <button
                          type="button"
                          className="cart-remove-btn"
                          onClick={() => removeItem(item._id)}
                          title="Remove item"
                        >
                          <BsTrash />
                        </button>
                      </div>

                      <div className="cartItem-bottom">
                        <div className="cartItem-controls">
                          <span className="cart-size-tag">Option: {item.size || "Standard"}</span>
                          <div className="cart-qty-stepper">
                            <button
                              type="button"
                              onClick={() => updateQuantity(item._id, "dec")}
                              aria-label="Decrease quantity"
                            >
                              −
                            </button>
                            <span className="tabular-nums">{item.quantity}</span>
                            <button
                              type="button"
                              onClick={() => updateQuantity(item._id, "inc")}
                              aria-label="Increase quantity"
                            >
                              +
                            </button>
                          </div>
                        </div>

                        <div className="cartItem-price tabular-nums">
                          <strong>{formatCurrency(lineTotal)}</strong>
                          {item.discount > 0 && (
                            <s>{formatCurrency(item.price * item.quantity)}</s>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <aside className="cartPriceBody">
              <h4>Order Summary</h4>
              <div className="price-row tabular-nums">
                <span>Total MRP</span>
                <span>{formatCurrency(totalMRP)}</span>
              </div>
              <div className="price-row tabular-nums discount">
                <span>Discount Savings</span>
                <span>− {formatCurrency(totalDiscount)}</span>
              </div>
              <div className="price-row tabular-nums">
                <span>Subtotal</span>
                <span>{formatCurrency(subtotal)}</span>
              </div>
              <div className="price-row tabular-nums">
                <span>Delivery Charges</span>
                <span className={deliveryCharges === 0 ? "free-ship" : ""}>
                  {deliveryCharges === 0 ? "FREE" : formatCurrency(deliveryCharges)}
                </span>
              </div>
              {deliveryCharges > 0 && (
                <p className="free-ship-hint tabular-nums">
                  Add {formatCurrency(1000 - subtotal)} more for free express delivery.
                </p>
              )}
              <hr />
              <div className="price-total tabular-nums">
                <span>Total Payable</span>
                <strong>{formatCurrency(finalTotal)}</strong>
              </div>
              <button
                type="button"
                className="cart-checkout-btn"
                onClick={openCheckout}
              >
                <BsBagCheck /> Proceed to Checkout
              </button>
            </aside>
          </div>
        )}
      </div>

      {showCheckoutModal && (
        <div className="shopez-modal-backdrop" role="dialog" aria-modal="true">
          <div className="shopez-modal">
            <div className="shopez-modal__header">
              <div>
                <h5>Complete Your Order</h5>
                <p>
                  {cartItems.length} {cartItems.length === 1 ? "item" : "items"} · Total{" "}
                  <strong>{formatCurrency(finalTotal)}</strong>
                </p>
              </div>
              <button
                type="button"
                className="shopez-modal__close"
                onClick={() => setShowCheckoutModal(false)}
                aria-label="Close checkout"
              >
                <BsX />
              </button>
            </div>

            <form className="shopez-modal__form" onSubmit={placeOrder}>
              <div className="checkout-grid">
                <div className="checkout-field full">
                  <label>Full Name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Recipient full name"
                    required
                  />
                </div>
                <div className="checkout-field">
                  <label>Mobile Number</label>
                  <input
                    type="tel"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    placeholder="10-digit mobile"
                    required
                  />
                </div>
                <div className="checkout-field">
                  <label>Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    required
                  />
                </div>
                <div className="checkout-field full">
                  <label>Delivery Address</label>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="House no, Street, City"
                    required
                  />
                </div>
                <div className="checkout-field">
                  <label>Pincode</label>
                  <input
                    type="text"
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    placeholder="560038"
                    required
                  />
                </div>
                <div className="checkout-field">
                  <label>Payment Method</label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    required
                  >
                    <option value="upi">UPI</option>
                    <option value="card">Credit / Debit Card</option>
                    <option value="netbanking">Netbanking</option>
                    <option value="cod">Cash on Delivery</option>
                  </select>
                </div>
              </div>

              <div className="shopez-modal__footer">
                <button
                  type="button"
                  className="btn-modal-secondary"
                  onClick={() => setShowCheckoutModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-modal-primary" disabled={placingOrder}>
                  {placingOrder ? "Placing Order..." : `Pay & Place Order (${formatCurrency(finalTotal)})`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
};

export default Cart;
