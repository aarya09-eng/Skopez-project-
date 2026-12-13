import React, { useContext, useEffect, useMemo, useState } from "react";
import "../../styles/AllProducts.css";
import { useNavigate } from "react-router-dom";
import { BsPencilSquare, BsTrash, BsPlusCircle, BsSearch } from "react-icons/bs";
import { GeneralContext } from "../../context/GeneralContext";
import axios, {
  API_BASE_URL,
  formatCurrency,
  getDiscountedPrice,
  handleImageError,
} from "../../utils/api";

const AllProducts = () => {
  const navigate = useNavigate();
  const { showToast } = useContext(GeneralContext);

  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [sortFilter, setSortFilter] = useState("popularity");
  const [categoryFilter, setCategoryFilter] = useState([]);
  const [genderFilter, setGenderFilter] = useState([]);

  const fetchData = async () => {
    try {
      const [prodRes, catRes] = await Promise.all([
        axios.get(`${API_BASE_URL}/api/products/fetch-products`),
        axios.get(`${API_BASE_URL}/api/products/fetch-categories`),
      ]);
      setProducts(Array.isArray(prodRes.data) ? prodRes.data : []);
      setCategories(Array.isArray(catRes.data) ? catRes.data : []);
    } catch (err) {
      console.error("Error loading products:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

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

  const handleDeleteProduct = async (product) => {
    if (!window.confirm(`Delete "${product.title}"? This action cannot be undone.`)) {
      return;
    }

    try {
      await axios.delete(`${API_BASE_URL}/api/products/delete-product/${product._id}`);
      setProducts((prev) => prev.filter((p) => p._id !== product._id));
      showToast("Product deleted", "info");
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to delete product", "error");
    }
  };

  const visibleProducts = useMemo(() => {
    let list = [...products];

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.title?.toLowerCase().includes(q) ||
          p.category?.toLowerCase().includes(q) ||
          p.brand?.toLowerCase().includes(q)
      );
    }

    if (categoryFilter.length > 0) {
      list = list.filter((p) => categoryFilter.includes(p.category));
    }

    if (genderFilter.length > 0) {
      list = list.filter((p) => genderFilter.includes(p.gender));
    }

    if (sortFilter === "low-price") {
      list.sort(
        (a, b) =>
          getDiscountedPrice(a.price, a.discount) -
          getDiscountedPrice(b.price, b.discount)
      );
    } else if (sortFilter === "high-price") {
      list.sort(
        (a, b) =>
          getDiscountedPrice(b.price, b.discount) -
          getDiscountedPrice(a.price, a.discount)
      );
    } else if (sortFilter === "discount") {
      list.sort((a, b) => (b.discount || 0) - (a.discount || 0));
    }

    return list;
  }, [products, search, categoryFilter, genderFilter, sortFilter]);

  return (
    <div className="all-products-page">
      <div className="all-products-shell">
        <div className="all-products-topbar">
          <div>
            <span>Catalog Inventory</span>
            <h3>All Products ({visibleProducts.length})</h3>
          </div>
          <div className="all-products-topbar__actions">
            <div className="admin-search-box">
              <BsSearch />
              <input
                type="text"
                placeholder="Filter catalog..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <button
              type="button"
              className="admin-primary-cta"
              onClick={() => navigate("/new-product")}
            >
              <BsPlusCircle /> New Product
            </button>
          </div>
        </div>

        <div className="all-products-container">
          <aside className="all-products-filter">
            <h4>Filters</h4>

            <div className="all-product-filter-group">
              <h6>Sort By</h6>
              {[
                { id: "admin-sort-pop", value: "popularity", label: "Newest / Popular" },
                { id: "admin-sort-low", value: "low-price", label: "Price: Low to High" },
                { id: "admin-sort-high", value: "high-price", label: "Price: High to Low" },
                { id: "admin-sort-disc", value: "discount", label: "Highest Discount" },
              ].map((opt) => (
                <label className="admin-filter-option" key={opt.value} htmlFor={opt.id}>
                  <input
                    id={opt.id}
                    type="radio"
                    name="adminSortFilter"
                    value={opt.value}
                    checked={sortFilter === opt.value}
                    onChange={(e) => setSortFilter(e.target.value)}
                  />
                  <span>{opt.label}</span>
                </label>
              ))}
            </div>

            {categories.length > 0 && (
              <div className="all-product-filter-group">
                <h6>Categories</h6>
                {categories.map((cat) => (
                  <label
                    className="admin-filter-option"
                    key={cat}
                    htmlFor={`admin-cat-${cat}`}
                  >
                    <input
                      id={`admin-cat-${cat}`}
                      type="checkbox"
                      value={cat}
                      checked={categoryFilter.includes(cat)}
                      onChange={handleCategoryCheckBox}
                    />
                    <span>{cat}</span>
                  </label>
                ))}
              </div>
            )}

            <div className="all-product-filter-group">
              <h6>Audience</h6>
              {["Men", "Women", "Unisex"].map((g) => (
                <label className="admin-filter-option" key={g} htmlFor={`admin-gen-${g}`}>
                  <input
                    id={`admin-gen-${g}`}
                    type="checkbox"
                    value={g}
                    checked={genderFilter.includes(g)}
                    onChange={handleGenderCheckBox}
                  />
                  <span>{g}</span>
                </label>
              ))}
            </div>
          </aside>

          <div className="all-products-body">
            {loading ? (
              <div className="admin-list-empty">Loading catalog...</div>
            ) : visibleProducts.length === 0 ? (
              <div className="admin-list-empty">No matching products found.</div>
            ) : (
              <div className="all-products">
                {visibleProducts.map((product) => {
                  const finalPrice = getDiscountedPrice(product.price, product.discount);
                  return (
                    <article className="all-product" key={product._id}>
                      <div className="all-product__media">
                        <img
                          src={product.mainImg}
                          alt={product.title}
                          onError={handleImageError}
                        />
                        {product.discount > 0 && (
                          <span className="all-product__badge tabular-nums">
                            -{product.discount}%
                          </span>
                        )}
                      </div>

                      <div className="all-product-data">
                        <span className="all-product__cat">{product.category}</span>
                        <h6>{product.title}</h6>
                        <p>{product.description}</p>
                        <div className="all-product__price tabular-nums">
                          <strong>{formatCurrency(finalPrice)}</strong>
                          {product.discount > 0 && <s>{formatCurrency(product.price)}</s>}
                        </div>
                      </div>

                      <div className="all-product__actions">
                        <button
                          type="button"
                          className="btn-admin-edit"
                          onClick={() => navigate(`/update-product/${product._id}`)}
                        >
                          <BsPencilSquare /> Update
                        </button>
                        <button
                          type="button"
                          className="btn-admin-del"
                          onClick={() => handleDeleteProduct(product)}
                          title="Delete product"
                        >
                          <BsTrash />
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AllProducts;
