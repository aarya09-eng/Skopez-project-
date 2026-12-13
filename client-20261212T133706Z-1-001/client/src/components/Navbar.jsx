import React, { useContext, useEffect, useRef, useState } from "react";
import { BsBag, BsCart3, BsPersonCircle, BsSearch, BsX, BsBoxArrowRight } from "react-icons/bs";
import "../styles/Navbar.css";
import { useLocation, useNavigate } from "react-router-dom";
import { GeneralContext } from "../context/GeneralContext";
import axios, { API_BASE_URL, handleImageError, formatCurrency, getDiscountedPrice } from "../utils/api";

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const searchWrapperRef = useRef(null);

  const {
    currentUser,
    cartCount,
    logout,
    productSearch,
    setProductSearch,
    handleSearch,
  } = useContext(GeneralContext);

  const usertype = currentUser?.usertype;
  const username = currentUser?.username;

  const [localQuery, setLocalQuery] = useState(productSearch || "");
  const [categories, setCategories] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);

  useEffect(() => {
    setLocalQuery(productSearch || "");
  }, [productSearch]);

  useEffect(() => {
    const loadNavData = async () => {
      try {
        const [catRes, prodRes] = await Promise.all([
          axios.get(`${API_BASE_URL}/api/products/fetch-categories`),
          axios.get(`${API_BASE_URL}/api/products/fetch-products`),
        ]);
        setCategories(Array.isArray(catRes.data) ? catRes.data : []);
        setAllProducts(Array.isArray(prodRes.data) ? prodRes.data : []);
      } catch (err) {
        console.error("Navbar data fetch error:", err);
      }
    };
    loadNavData();
  }, [location.pathname]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchWrapperRef.current && !searchWrapperRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const trimmed = localQuery.trim().toLowerCase();

  const matchingCategories = trimmed
    ? categories.filter((c) => c.toLowerCase().includes(trimmed)).slice(0, 3)
    : [];

  const matchingProducts = trimmed
    ? allProducts
        .filter(
          (p) =>
            p.title?.toLowerCase().includes(trimmed) ||
            p.category?.toLowerCase().includes(trimmed) ||
            p.brand?.toLowerCase().includes(trimmed)
        )
        .slice(0, 5)
    : [];

  const triggerSearch = (e) => {
    if (e) e.preventDefault();
    setShowDropdown(false);
    const exactCat = categories.find((c) => c.toLowerCase() === trimmed);
    if (exactCat) {
      setProductSearch("");
      navigate(`/category/${exactCat}`);
      return;
    }
    handleSearch(localQuery);
  };

  const clearSearch = () => {
    setLocalQuery("");
    setProductSearch("");
    setShowDropdown(false);
  };

  if (usertype === "admin") {
    const navItems = [
      { label: "Dashboard", path: "/admin" },
      { label: "Users", path: "/all-users" },
      { label: "Orders", path: "/all-orders" },
      { label: "Products", path: "/all-products" },
      { label: "New Product", path: "/new-product" },
    ];

    return (
      <header className="navbar-admin">
        <div className="navbar-admin__inner">
          <div className="navbar-admin__brand" onClick={() => navigate("/admin")}>
            <span className="brand-mark brand-mark--admin">
              <BsBag />
            </span>
            <div>
              <h3>ShopEZ</h3>
              <span className="admin-badge">Admin Console</span>
            </div>
          </div>

          <nav className="navbar-admin__nav">
            <ul>
              {navItems.map((item) => (
                <li
                  key={item.path}
                  className={location.pathname === item.path ? "active" : ""}
                  onClick={() => navigate(item.path)}
                >
                  {item.label}
                </li>
              ))}
            </ul>
            <button type="button" className="admin-logout-btn" onClick={logout}>
              <BsBoxArrowRight />
              <span>Logout</span>
            </button>
          </nav>
        </div>
      </header>
    );
  }

  return (
    <header className="navbar">
      <div className="navbar__inner">
        <div
          className="navbar__brand"
          onClick={() => {
            setProductSearch("");
            navigate("/");
          }}
        >
          <span className="brand-mark">
            <BsBag />
          </span>
          <h3>ShopEZ</h3>
        </div>

        <form className="nav-search" ref={searchWrapperRef} onSubmit={triggerSearch}>
          <BsSearch className="nav-search__leading-icon" />
          <input
            type="text"
            name="nav-search"
            id="nav-search"
            value={localQuery}
            placeholder="Search products, brands, or categories..."
            onFocus={() => setShowDropdown(true)}
            onChange={(e) => {
              setLocalQuery(e.target.value);
              setShowDropdown(true);
            }}
          />
          {localQuery && (
            <button
              type="button"
              className="nav-search__clear"
              onClick={clearSearch}
              aria-label="Clear search"
            >
              <BsX />
            </button>
          )}
          <button type="submit" className="nav-search__submit">
            Search
          </button>

          {showDropdown && trimmed && (
            <div className="search-result-data">
              {matchingCategories.length === 0 && matchingProducts.length === 0 ? (
                <div className="search-empty">
                  No matches for &ldquo;{localQuery}&rdquo;. Press Search to filter catalog or try{" "}
                  <span
                    onClick={() => {
                      setShowDropdown(false);
                      navigate("/category/Electronics");
                    }}
                  >
                    Electronics
                  </span>
                  ,{" "}
                  <span
                    onClick={() => {
                      setShowDropdown(false);
                      navigate("/category/Fashion");
                    }}
                  >
                    Fashion
                  </span>
                  .
                </div>
              ) : (
                <>
                  {matchingCategories.length > 0 && (
                    <div className="search-section">
                      <div className="search-section__title">Categories</div>
                      <div className="search-cat-pills">
                        {matchingCategories.map((cat) => (
                          <button
                            type="button"
                            key={cat}
                            className="search-cat-pill"
                            onClick={() => {
                              setShowDropdown(false);
                              navigate(`/category/${cat}`);
                            }}
                          >
                            {cat}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {matchingProducts.length > 0 && (
                    <div className="search-section">
                      <div className="search-section__title">Products</div>
                      {matchingProducts.map((item) => (
                        <div
                          key={item._id}
                          className="search-product-row"
                          onClick={() => {
                            setShowDropdown(false);
                            navigate(`/product/${item._id}`);
                          }}
                        >
                          <img
                            src={item.mainImg}
                            alt={item.title}
                            onError={handleImageError}
                          />
                          <div className="search-product-row__info">
                            <strong>{item.title}</strong>
                            <span>{item.category}</span>
                          </div>
                          <span className="search-product-row__price tabular-nums">
                            {formatCurrency(getDiscountedPrice(item.price, item.discount))}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </form>

        <div className="nav-content">
          {!usertype ? (
            <button
              type="button"
              className="nav-login-btn"
              onClick={() => navigate("/auth")}
            >
              Sign In
            </button>
          ) : (
            <div className="nav-content-icons">
              <button
                type="button"
                className="nav-profile"
                onClick={() => navigate("/profile")}
                title="View profile & orders"
              >
                <BsPersonCircle className="navbar-icons" />
                <span>{username || "Account"}</span>
              </button>

              <button
                type="button"
                className="nav-cart"
                onClick={() => navigate("/cart")}
                title="Shopping cart"
              >
                <BsCart3 className="navbar-icons" />
                <span className="cart-label">Cart</span>
                {cartCount > 0 && <span className="cart-count tabular-nums">{cartCount}</span>}
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
