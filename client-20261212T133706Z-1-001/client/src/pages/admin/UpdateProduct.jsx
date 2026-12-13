import React, { useContext, useEffect, useState } from "react";
import "../../styles/NewProducts.css";
import { useNavigate, useParams } from "react-router-dom";
import { BsArrowLeft, BsCheck2Circle } from "react-icons/bs";
import { GeneralContext } from "../../context/GeneralContext";
import axios, { API_BASE_URL, handleImageError } from "../../utils/api";

const SIZE_OPTIONS = ["S", "M", "L", "XL", "Standard", "128GB", "256GB", "512GB"];

const UpdateProduct = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useContext(GeneralContext);

  const [productName, setProductName] = useState("");
  const [productBrand, setProductBrand] = useState("ShopEZ");
  const [productDescription, setProductDescription] = useState("");
  const [productMainImg, setProductMainImg] = useState("");
  const [productCarouselImg1, setProductCarouselImg1] = useState("");
  const [productCarouselImg2, setProductCarouselImg2] = useState("");
  const [productCarouselImg3, setProductCarouselImg3] = useState("");
  const [productSizes, setProductSizes] = useState([]);
  const [productGender, setProductGender] = useState("Unisex");
  const [productCategory, setProductCategory] = useState("");
  const [productNewCategory, setProductNewCategory] = useState("");
  const [productPrice, setProductPrice] = useState("");
  const [productDiscount, setProductDiscount] = useState("0");
  const [productStock, setProductStock] = useState("25");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [availableCategories, setAvailableCategories] = useState([]);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [catRes, prodRes] = await Promise.all([
          axios.get(`${API_BASE_URL}/api/products/fetch-categories`),
          axios.get(`${API_BASE_URL}/api/products/fetch-product-details/${id}`),
        ]);
        setAvailableCategories(Array.isArray(catRes.data) ? catRes.data : []);

        const p = prodRes.data;
        setProductName(p.title || "");
        setProductBrand(p.brand || "ShopEZ");
        setProductDescription(p.description || "");
        setProductMainImg(p.mainImg || "");
        setProductCarouselImg1(p.carousel?.[0] || "");
        setProductCarouselImg2(p.carousel?.[1] || "");
        setProductCarouselImg3(p.carousel?.[2] || "");
        setProductSizes(Array.isArray(p.sizes) ? p.sizes : []);
        setProductGender(p.gender || "Unisex");
        setProductCategory(p.category || "");
        setProductPrice(String(p.price ?? ""));
        setProductDiscount(String(p.discount ?? 0));
        setProductStock(String(p.stock ?? 25));
      } catch (err) {
        showToast("Could not load product details", "error");
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [id, showToast]);

  const toggleSize = (sizeVal) => {
    setProductSizes((prev) =>
      prev.includes(sizeVal)
        ? prev.filter((s) => s !== sizeVal)
        : [...prev, sizeVal]
    );
  };

  const handleUpdateProduct = async (e) => {
    e.preventDefault();
    if (!productName.trim() || !productPrice || Number(productPrice) <= 0) {
      showToast("Please enter a valid product name and price", "error");
      return;
    }

    setSubmitting(true);
    try {
      await axios.put(`${API_BASE_URL}/api/products/update-product/${id}`, {
        productName: productName.trim(),
        productBrand: productBrand.trim() || "ShopEZ",
        productDescription: productDescription.trim(),
        productMainImg: productMainImg.trim(),
        productCarousel: [
          productCarouselImg1.trim(),
          productCarouselImg2.trim(),
          productCarouselImg3.trim(),
        ].filter(Boolean),
        productSizes,
        productGender,
        productCategory,
        productNewCategory: productNewCategory.trim(),
        productPrice: Number(productPrice),
        productDiscount: Number(productDiscount) || 0,
        productStock: Number(productStock) || 25,
      });

      showToast("Product updated successfully!", "success");
      navigate("/all-products");
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to update product", "error");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="new-product-page">
        <div className="new-product-shell">
          <div className="admin-list-empty">Loading product editor...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="new-product-page">
      <div className="new-product-shell">
        <button
          type="button"
          className="admin-back-btn"
          onClick={() => navigate("/all-products")}
        >
          <BsArrowLeft /> Back to Products
        </button>

        <form className="new-product-container" onSubmit={handleUpdateProduct}>
          <div className="new-product-header">
            <h3>Update Product</h3>
            <p>Edit pricing, imagery, variants, and description</p>
          </div>

          <div className="new-product-grid">
            <div className="np-field">
              <label htmlFor="up-name">Product Name</label>
              <input
                id="up-name"
                type="text"
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                required
              />
            </div>

            <div className="np-field">
              <label htmlFor="up-brand">Brand</label>
              <input
                id="up-brand"
                type="text"
                value={productBrand}
                onChange={(e) => setProductBrand(e.target.value)}
              />
            </div>

            <div className="np-field full">
              <label htmlFor="up-desc">Description</label>
              <textarea
                id="up-desc"
                rows={3}
                value={productDescription}
                onChange={(e) => setProductDescription(e.target.value)}
                required
              />
            </div>

            <div className="np-field full">
              <label htmlFor="up-main-img">Primary Thumbnail Image URL</label>
              <input
                id="up-main-img"
                type="url"
                value={productMainImg}
                onChange={(e) => setProductMainImg(e.target.value)}
                required
              />
              {productMainImg && (
                <div className="np-img-preview">
                  <img
                    src={productMainImg}
                    alt="Thumbnail preview"
                    onError={handleImageError}
                  />
                </div>
              )}
            </div>

            <div className="np-field">
              <label htmlFor="up-c1">Gallery Image 1 URL</label>
              <input
                id="up-c1"
                type="url"
                value={productCarouselImg1}
                onChange={(e) => setProductCarouselImg1(e.target.value)}
              />
            </div>

            <div className="np-field">
              <label htmlFor="up-c2">Gallery Image 2 URL</label>
              <input
                id="up-c2"
                type="url"
                value={productCarouselImg2}
                onChange={(e) => setProductCarouselImg2(e.target.value)}
              />
            </div>

            <div className="np-field full">
              <label htmlFor="up-c3">Gallery Image 3 URL</label>
              <input
                id="up-c3"
                type="url"
                value={productCarouselImg3}
                onChange={(e) => setProductCarouselImg3(e.target.value)}
              />
            </div>

            <div className="np-field full">
              <label>Available Sizes / Options</label>
              <div className="np-chip-row">
                {SIZE_OPTIONS.map((sz) => (
                  <button
                    type="button"
                    key={sz}
                    className={`np-chip ${productSizes.includes(sz) ? "active" : ""}`}
                    onClick={() => toggleSize(sz)}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>

            <div className="np-field">
              <label>Target Audience</label>
              <div className="np-chip-row">
                {["Men", "Women", "Unisex"].map((g) => (
                  <button
                    type="button"
                    key={g}
                    className={`np-chip ${productGender === g ? "active" : ""}`}
                    onClick={() => setProductGender(g)}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>

            <div className="np-field">
              <label htmlFor="up-cat">Category</label>
              <select
                id="up-cat"
                value={productCategory}
                onChange={(e) => setProductCategory(e.target.value)}
                required
              >
                <option value="">Choose category...</option>
                {availableCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
                <option value="new category">+ Create new category</option>
              </select>
            </div>

            {productCategory === "new category" && (
              <div className="np-field full">
                <label htmlFor="up-new-cat">New Category Name</label>
                <input
                  id="up-new-cat"
                  type="text"
                  value={productNewCategory}
                  onChange={(e) => setProductNewCategory(e.target.value)}
                  required
                />
              </div>
            )}

            <div className="np-field">
              <label htmlFor="up-price">Price (₹)</label>
              <input
                id="up-price"
                type="number"
                min="1"
                value={productPrice}
                onChange={(e) => setProductPrice(e.target.value)}
                required
              />
            </div>

            <div className="np-field">
              <label htmlFor="up-discount">Discount (%)</label>
              <input
                id="up-discount"
                type="number"
                min="0"
                max="95"
                value={productDiscount}
                onChange={(e) => setProductDiscount(e.target.value)}
              />
            </div>

            <div className="np-field">
              <label htmlFor="up-stock">Stock Units</label>
              <input
                id="up-stock"
                type="number"
                min="0"
                value={productStock}
                onChange={(e) => setProductStock(e.target.value)}
              />
            </div>
          </div>

          <button type="submit" className="np-submit-btn" disabled={submitting}>
            <BsCheck2Circle /> {submitting ? "Saving Changes..." : "Save Changes"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default UpdateProduct;
