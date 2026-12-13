import React, { useContext, useEffect, useMemo, useState } from "react";
import "../styles/Products.css";
import { useNavigate } from "react-router-dom";
import { BsStarFill, BsCartPlus, BsSliders, BsX } from "react-icons/bs";
import { GeneralContext } from "../context/GeneralContext";
import axios, {
  API_BASE_URL,
  formatCurrency,
  getDiscountedPrice,
  handleImageError,
} from "../utils/api";

const Products = ({ category = "all" }) => {
  const navigate = useNavigate();
  const {
    currentUser,
    productSearch,
    setProductSearch,
    fetchCartCount,
    showToast,
  } = useContext(GeneralContext);

  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [sortFilter, setSortFilter] = useState("popularity");
  const [categoryFilter, setCategoryFilter] = useState([]);
  const [genderFilter, setGenderFilter] = useState([]);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [prodRes, catRes] = await Promise.all([
          axios.get(`${API_BASE_URL}/api/products/fetch-products`),
          axios.get(`${API_BASE_URL}/api/products/fetch-categories`),
        ]);

        const all = Array.isArray(prodRes.data) ? prodRes.data : [];
        if (category === "all") {
          setProducts(all);
        } else {
          setProducts(
            all.filter(
              (p) => p.category?.toLowerCase() === category.toLowerCase()
            )
          );
        }

        setCategories(Array.isArray(catRes.data) ? catRes.data : []);
      } catch (err) {
        console.error("Failed to load products:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    setCategoryFilter([]);
    setGenderFilter([]);
  }, [category]);

  const handleCategoryCheckBox = (e) => {
    const value = e.target.value;
    setCategoryFilter((prev) =>
      e.target.checked ? [...prev, value] : prev.filter((item) => item !== value)
    );
  };

  const handleGenderCheckBox = (e) => {
    const value = e.target.value;
    setGenderFilter((prev) =>
      e.target.checked ? [...prev, value] : prev.filter((item) => item !== value)
    );
  };

  const resetAllFilters = () => {
    setSortFilter("popularity");
    setCategoryFilter([]);
    setGenderFilter([]);
    setProductSearch("");
  };

  const visibleProducts = useMemo(() => {
    let filtered = [...products];

    if (productSearch && productSearch.trim()) {
      const q = productSearch.trim().toLowerCase();
      filtered = filtered.filter(
        (p) =>
          p.title?.toLowerCase().includes(q) ||
          p.description?.toLowerCase().includes(q) ||
          p.category?.toLowerCase().includes(q) ||
          p.brand?.toLowerCase().includes(q)
      );
    }

    if (categoryFilter.length > 0) {
      filtered = filtered.filter((p) => categoryFilter.includes(p.category));
    }

    if (genderFilter.length > 0) {
      filtered = filtered.filter((p) => genderFilter.includes(p.gender));
    }

    if (sortFilter === "low-price") {
      filtered.sort(
        (a, b) =>
          getDiscountedPrice(a.price, a.discount) -
          getDiscountedPrice(b.price, b.discount)
      );
    } else if (sortFilter === "high-price") {
      filtered.sort(
        (a, b) =>
          getDiscountedPrice(b.price, b.discount) -
          getDiscountedPrice(a.price, a.discount)
      );
    } else if (sortFilter === "discount") {
      filtered.sort((a, b) => (b.discount || 0) - (a.discount || 0));
    }

    return filtered;
  }, [products, productSearch, categoryFilter, genderFilter, sortFilter]);

  const handleQuickAdd = async (e, product) => {
    e.stopPropagation();

    if (!currentUser) {
      showToast("Please sign in to add items to your cart", "info");
      navigate("/auth");
      return;
    }

    if (currentUser.usertype === "admin") {
      showToast("Switch to a customer account to add items to cart", "info");
      return;
    }

    try {
      const defaultSize =
        Array.isArray(product.sizes) && product.sizes.length > 0
          ? product.sizes[0]
          : "Standard";

      await axios.post(`${API_BASE_URL}/api/cart/add-to-cart`, {
        productId: product._id,
        title: product.title,
        description: product.description,
        mainImg: product.mainImg,
        size: defaultSize,
        quantity: 1,
        price: product.price,
        discount: product.discount,
      });

      await fetchCartCount();
      showToast(`Added "${product.title}" to cart`, "success");
    } catch (err) {
      showToast(err.response?.data?.message || "Could not add item to cart", "error");
    }
  };

  const hasActiveFilters =
    sortFilter !== "popularity" ||
    categoryFilter.length > 0 ||
    genderFilter.length > 0 ||
    Boolean(productSearch?.trim());

  return (
    <section className="products-container">
      <aside className={`products-filter ${mobileFiltersOpen ? "is-open" : ""}`}>
        <div className="products-filter__head">
          <h4>
            <BsSliders /> Filters
          </h4>
          {hasActiveFilters && (
            <button type="button" className="reset-filters-btn" onClick={resetAllFilters}>
              Reset
            </button>
          )}
        </div>

        <div className="product-filters-body">
          <div className="filter-group">
            <h6>Sort By</h6>
            <div className="sub-filter-body">
              {[
                { id: "sort-pop", value: "popularity", label: "Featured / Popular" },
                { id: "sort-low", value: "low-price", label: "Price: Low to High" },
                { id: "sort-high", value: "high-price", label: "Price: High to Low" },
                { id: "sort-disc", value: "discount", label: "Highest Discount" },
              ].map((opt) => (
                <label className="filter-option" key={opt.value} htmlFor={opt.id}>
                  <input
                    id={opt.id}
                    type="radio"
                    name="productSort"
                    value={opt.value}
                    checked={sortFilter === opt.value}
                    onChange={(e) => setSortFilter(e.target.value)}
                  />
                  <span>{opt.label}</span>
                </label>
              ))}
            </div>
          </div>

          {category === "all" && categories.length > 0 && (
            <div className="filter-group">
              <h6>Categories</h6>
              <div className="sub-filter-body">
                {categories.map((cat) => (
                  <label className="filter-option" key={cat} htmlFor={`cat-${cat}`}>
                    <input
                      id={`cat-${cat}`}
                      type="checkbox"
                      value={cat}
                      checked={categoryFilter.includes(cat)}
                      onChange={handleCategoryCheckBox}
                    />
                    <span>{cat}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          <div className="filter-group">
            <h6>Audience</h6>
            <div className="sub-filter-body">
              {["Men", "Women", "Unisex"].map((g) => (
                <label className="filter-option" key={g} htmlFor={`gender-${g}`}>
                  <input
                    id={`gender-${g}`}
                    type="checkbox"
                    value={g}
                    checked={genderFilter.includes(g)}
                    onChange={handleGenderCheckBox}
                  />
                  <span>{g}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
      </aside>

      <div className="products-body">
        <div className="products-body__header">
          <div>
            <h3>{category === "all" ? "Curated Catalog" : category}</h3>
            <p className="products-count tabular-nums">
              Showing {visibleProducts.length} {visibleProducts.length === 1 ? "product" : "products"}
            </p>
          </div>

          <div className="products-body__actions">
            {productSearch?.trim() && (
              <span className="active-search-chip">
                Search: &ldquo;{productSearch}&rdquo;
                <button
                  type="button"
                  onClick={() => setProductSearch("")}
                  aria-label="Clear search filter"
                >
                  <BsX />
                </button>
              </span>
            )}
            <button
              type="button"
              className="mobile-filter-toggle"
              onClick={() => setMobileFiltersOpen((prev) => !prev)}
            >
              <BsSliders /> {mobileFiltersOpen ? "Hide Filters" : "Filters"}
            </button>
          </div>
        </div>

        {loading ? (
          <div className="products">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div className="product-skeleton" key={n}>
                <div className="product-skeleton__img" />
                <div className="product-skeleton__line w-75" />
                <div className="product-skeleton__line w-50" />
              </div>
            ))}
          </div>
        ) : visibleProducts.length === 0 ? (
          <div className="products-empty">
            <h5>No matching products found</h5>
            <p>Try adjusting your filters or clearing the search query to see more items.</p>
            {hasActiveFilters && (
              <button type="button" className="btn btn-primary" onClick={resetAllFilters}>
                Clear all filters
              </button>
            )}
          </div>
        ) : (
          <div className="products">
            {visibleProducts.map((product) => {
              const finalPrice = getDiscountedPrice(product.price, product.discount);
              return (
                <article
                  className="product"
                  key={product._id}
                  onClick={() => navigate(`/product/${product._id}`)}
                >
                  <div className="product__media">
                    <img
                      src={product.mainImg}
                      alt={product.title}
                      onError={handleImageError}
                    />
                    {product.discount > 0 && (
                      <span className="product__discount-badge tabular-nums">
                        {product.discount}% OFF
                      </span>
                    )}
                    <button
                      type="button"
                      className="product__quick-add"
                      onClick={(e) => handleQuickAdd(e, product)}
                      title="Quick add to cart"
                    >
                      <BsCartPlus /> Add
                    </button>
                  </div>

                  <div className="product-data">
                    <div className="product-data__meta">
                      <span className="product-data__category">{product.category}</span>
                      <span className="product-data__rating tabular-nums">
                        <BsStarFill /> {(product.rating || 4.4).toFixed(1)}
                      </span>
                    </div>

                    <h6>{product.title}</h6>
                    <p>{product.description}</p>

                    <div className="product-data__pricing tabular-nums">
                      <strong>{formatCurrency(finalPrice)}</strong>
                      {product.discount > 0 && <s>{formatCurrency(product.price)}</s>}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};

export default Products;
