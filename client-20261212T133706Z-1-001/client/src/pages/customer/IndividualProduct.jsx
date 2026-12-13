import React, { useContext, useEffect, useMemo, useState } from "react";
import "../../styles/IndividualProduct.css";
import { HiOutlineArrowSmLeft } from "react-icons/hi";
import {
  BsStarFill,
  BsTruck,
  BsShieldCheck,
  BsCartPlus,
  BsLightningChargeFill,
  BsX,
} from "react-icons/bs";
import { useNavigate, useParams } from "react-router-dom";
import Footer from "../../components/Footer";
import { GeneralContext } from "../../context/GeneralContext";
import axios, {
  API_BASE_URL,
  formatCurrency,
  getDiscountedPrice,
  handleImageError,
} from "../../utils/api";

const IndividualProduct = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentUser, fetchCartCount, showToast } = useContext(GeneralContext);

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState("");
  const [productQuantity, setProductQuantity] = useState(1);
  const [size, setSize] = useState("");

  const [showCheckoutModal, setShowCheckoutModal] = useState(false);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [name, setName] = useState(currentUser?.username || "");
  const [mobile, setMobile] = useState(currentUser?.mobile || "");
  const [email, setEmail] = useState(currentUser?.email || "");
  const [address, setAddress] = useState(currentUser?.address || "");
  const [pincode, setPincode] = useState(currentUser?.pincode || "");
  const [paymentMethod, setPaymentMethod] = useState("upi");

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      try {
        const res = await axios.get(
          `${API_BASE_URL}/api/products/fetch-product-details/${id}`
        );
        const data = res.data;
        setProduct(data);
        setActiveImage(data.mainImg || data.carousel?.[0] || "");
        if (Array.isArray(data.sizes) && data.sizes.length > 0) {
          setSize(data.sizes[0]);
        } else {
          setSize("Standard");
        }
      } catch (err) {
        console.error("Failed to fetch product:", err);
        setProduct(null);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  const galleryImages = useMemo(() => {
    if (!product) return [];
    const list = [product.mainImg, ...(product.carousel || [])].filter(
      (url) => typeof url === "string" && url.trim().length > 0
    );
    return Array.from(new Set(list));
  }, [product]);

  const requireCustomerAuth = () => {
    if (!currentUser) {
      showToast("Please sign in to continue", "info");
      navigate("/auth");
      return false;
    }
    if (currentUser.usertype === "admin") {
      showToast("Admin accounts cannot place customer orders", "info");
      return false;
    }
    return true;
  };

  const handleOpenBuyNow = () => {
    if (!requireCustomerAuth()) return;
    setName((prev) => prev || currentUser?.username || "");
    setEmail((prev) => prev || currentUser?.email || "");
    setMobile((prev) => prev || currentUser?.mobile || "");
    setAddress((prev) => prev || currentUser?.address || "");
    setPincode((prev) => prev || currentUser?.pincode || "");
    setShowCheckoutModal(true);
  };

  const buyNow = async (e) => {
    e.preventDefault();
    if (!requireCustomerAuth() || !product) return;

    if (!name.trim() || !mobile.trim() || !email.trim() || !address.trim() || !pincode.trim() || !paymentMethod) {
      showToast("Please complete all shipping and payment fields", "error");
      return;
    }

    setPlacingOrder(true);
    try {
      await axios.post(`${API_BASE_URL}/api/orders/buy-product`, {
        name: name.trim(),
        email: email.trim(),
        mobile: mobile.trim(),
        address: address.trim(),
        pincode: pincode.trim(),
        title: product.title,
        description: product.description,
        mainImg: product.mainImg,
        size: size || "Standard",
        quantity: Number(productQuantity),
        price: product.price,
        discount: product.discount,
        paymentMethod,
        orderDate: new Date().toISOString(),
      });

      setShowCheckoutModal(false);
      showToast("Order placed successfully!", "success");
      navigate("/profile");
    } catch (err) {
      showToast(err.response?.data?.message || "Order placement failed", "error");
    } finally {
      setPlacingOrder(false);
    }
  };

  const handleAddToCart = async () => {
    if (!requireCustomerAuth() || !product) return;

    try {
      await axios.post(`${API_BASE_URL}/api/cart/add-to-cart`, {
        productId: product._id,
        title: product.title,
        description: product.description,
        mainImg: product.mainImg,
        size: size || "Standard",
        quantity: Number(productQuantity),
        price: product.price,
        discount: product.discount,
      });
      await fetchCartCount();
      showToast("Added to your shopping cart!", "success");
    } catch (err) {
      showToast(err.response?.data?.message || "Could not add to cart", "error");
    }
  };

  if (loading) {
    return (
      <div className="IndividualProduct-page">
        <div className="product-loading-card">Loading product details...</div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="IndividualProduct-page">
        <div className="product-loading-card">
          <h4>Product not found</h4>
          <button type="button" className="btn btn-primary mt-3" onClick={() => navigate("/")}>
            Return to Storefront
          </button>
        </div>
      </div>
    );
  }

  const unitFinalPrice = getDiscountedPrice(product.price, product.discount);
  const totalSavings = Math.max(0, (product.price - unitFinalPrice) * productQuantity);

  return (
    <div className="IndividualProduct-page">
      <div className="product-breadcrumb">
        <button type="button" className="product-back-btn" onClick={() => navigate(-1)}>
          <HiOutlineArrowSmLeft /> Back
        </button>
        <span onClick={() => navigate(`/category/${product.category}`)}>
          {product.category}
        </span>
      </div>

      <div className="IndividualProduct-body">
        <div className="product-gallery">
          <div className="product-gallery__main">
            <img
              src={activeImage || product.mainImg}
              alt={product.title}
              onError={handleImageError}
            />
            {product.discount > 0 && (
              <span className="gallery-discount-pill tabular-nums">
                {product.discount}% OFF
              </span>
            )}
          </div>

          {galleryImages.length > 1 && (
            <div className="product-gallery__thumbs">
              {galleryImages.map((imgUrl, idx) => (
                <button
                  type="button"
                  key={`${imgUrl}-${idx}`}
                  className={`gallery-thumb ${activeImage === imgUrl ? "active" : ""}`}
                  onClick={() => setActiveImage(imgUrl)}
                >
                  <img src={imgUrl} alt={`${product.title} view ${idx + 1}`} onError={handleImageError} />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="IndividualProduct-data">
          <div className="product-meta-top">
            <span className="product-brand-pill">{product.brand || "ShopEZ"}</span>
            <span className="product-rating-pill tabular-nums">
              <BsStarFill /> {(product.rating || 4.5).toFixed(1)} ({product.ratingCount || 48} reviews)
            </span>
          </div>

          <h1>{product.title}</h1>
          <p className="product-description">{product.description}</p>

          <div className="product-price-box tabular-nums">
            <div className="product-price-main">
              <strong>{formatCurrency(unitFinalPrice)}</strong>
              {product.discount > 0 && <s>{formatCurrency(product.price)}</s>}
            </div>
            {totalSavings > 0 && (
              <span className="product-savings-badge">
                Save {formatCurrency(totalSavings)} on this order
              </span>
            )}
          </div>

          {Array.isArray(product.sizes) && product.sizes.length > 0 && (
            <div className="product-option-block">
              <label>Select Option / Size</label>
              <div className="size-chip-grid">
                {product.sizes.map((s) => (
                  <button
                    type="button"
                    key={s}
                    className={`size-chip ${size === s ? "active" : ""}`}
                    onClick={() => setSize(s)}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="product-option-block">
            <label>Quantity</label>
            <div className="qty-stepper">
              <button
                type="button"
                onClick={() => setProductQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
              >
                −
              </button>
              <span className="tabular-nums">{productQuantity}</span>
              <button
                type="button"
                onClick={() => setProductQuantity((q) => Math.min(10, q + 1))}
                aria-label="Increase quantity"
              >
                +
              </button>
            </div>
          </div>

          <div className="productBuyingButtons">
            <button type="button" className="btn-buy-now" onClick={handleOpenBuyNow}>
              <BsLightningChargeFill /> Buy Now · {formatCurrency(unitFinalPrice * productQuantity)}
            </button>
            <button type="button" className="btn-add-cart" onClick={handleAddToCart}>
              <BsCartPlus /> Add to Cart
            </button>
          </div>

          <div className="product-guarantees">
            <div>
              <BsTruck />
              <span>Estimated delivery within 5 business days</span>
            </div>
            <div>
              <BsShieldCheck />
              <span>100% genuine product &amp; easy cancellation before delivery</span>
            </div>
          </div>
        </div>
      </div>

      {showCheckoutModal && (
        <div className="shopez-modal-backdrop" role="dialog" aria-modal="true">
          <div className="shopez-modal">
            <div className="shopez-modal__header">
              <div>
                <h5>Express Checkout</h5>
                <p>
                  {product.title} ({size}) × {productQuantity} —{" "}
                  <strong>{formatCurrency(unitFinalPrice * productQuantity)}</strong>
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

            <form className="shopez-modal__form" onSubmit={buyNow}>
              <div className="checkout-grid">
                <div className="checkout-field full">
                  <label>Full Name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Recipient name"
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
                  {placingOrder ? "Placing Order..." : "Confirm & Place Order"}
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

export default IndividualProduct;
