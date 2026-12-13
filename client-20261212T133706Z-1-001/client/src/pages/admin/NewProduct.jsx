import React, { useContext, useEffect, useState } from "react";
import "../../styles/NewProducts.css";
import { useNavigate } from "react-router-dom";
import { BsArrowLeft, BsPlusCircle } from "react-icons/bs";
import { GeneralContext } from "../../context/GeneralContext";
import axios, { API_BASE_URL, handleImageError } from "../../utils/api";

const SIZE_OPTIONS = ["S", "M", "L", "XL", "Standard", "128GB", "256GB", "512GB"];

const NewProduct = () => {
  const navigate = useNavigate();
  const { showToast } = useContext(GeneralContext);

  const [productName, setProductName] = useState("");
  const [productBrand, setProductBrand] = useState("ShopEZ");
  const [productDescription, setProductDescription] = useState("");
  const [productMainImg, setProductMainImg] = useState("");
  const [productCarouselImg1, setProductCarouselImg1] = useState("");
  const [productCarouselImg2, setProductCarouselImg2] = useState("");
  const [productCarouselImg3, setProductCarouselImg3] = useState("");
  const [productSizes, setProductSizes] = useState(["Standard"]);
  const [productGender, setProductGender] = useState("Unisex");
  const [productCategory, setProductCategory] = useState("");
  const [productNewCategory, setProductNewCategory] = useState("");
  const [productPrice, setProductPrice] = useState("");
  const [productDiscount, setProductDiscount] = useState("0");
  const [productStock, setProductStock] = useState("25");
  const [submitting, setSubmitting] = useState(false);

  const [availableCategories, setAvailableCategories] = useState([]);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await axios.get(`${API_BASE_URL}/api/products/fetch-categories`);
        setAvailableCategories(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        console.error("Failed to fetch categories:", err);
      }
    };
    fetchCategories();
  }, []);

  const toggleSize = (sizeVal) => {
    setProductSizes((prev) =>
      prev.includes(sizeVal)
        ? prev.filter((s) => s !== sizeVal)
        : [...prev, sizeVal]
    );
  };

  const handleNewProduct = async (e) => {
    e.preventDefault();

    if (!productName.trim() || !productPrice || Number(productPrice) <= 0) {
      showToast("Please enter a valid product name and price", "error");
      return;
    }
    if (!productCategory || (productCategory === "new category" && !productNewCategory.trim())) {
      showToast("Please select or enter a category", "error");
      return;
    }

    setSubmitting(true);
    try {
      await axios.post(`${API_BASE_URL}/api/products/add-new-product`, {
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

      showToast("Product published to catalog!", "success");
      navigate("/all-products");
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to add product", "error");
    } finally {
      setSubmitting(false);
    }
  };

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

        <form className="new-product-container" onSubmit={handleNewProduct}>
          <div className="new-product-header">
            <h3>Add New Product</h3>
            <p>Create a new listing for the ShopEZ storefront</p>
          </div>

          <div className="new-product-grid">
            <div className="np-field">
              <label htmlFor="np-name">Product Name</label>
              <input
                id="np-name"
                type="text"
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                placeholder="e.g. SoundSphere Studio Headphones"
                required
              />
            </div>

            <div className="np-field">
              <label htmlFor="np-brand">Brand</label>
              <input
                id="np-brand"
                type="text"
                value={productBrand}
                onChange={(e) => setProductBrand(e.target.value)}
                placeholder="e.g. SoundSphere"
              />
            </div>

            <div className="np-field full">
              <label htmlFor="np-desc">Description</label>
              <textarea
                id="np-desc"
                rows={3}
                value={productDescription}
                onChange={(e) => setProductDescription(e.target.value)}
                placeholder="Highlight materials, features, and specifications..."
                required
              />
            </div>

            <div className="np-field full">
              <label htmlFor="np-main-img">Primary Thumbnail Image URL</label>
              <input
                id="np-main-img"
                type="url"
                value={productMainImg}
                onChange={(e) => setProductMainImg(e.target.value)}
                placeholder="https://images.unsplash.com/..."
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
              <label htmlFor="np-c1">Gallery Image 1 URL</label>
              <input
                id="np-c1"
                type="url"
                value={productCarouselImg1}
                onChange={(e) => setProductCarouselImg1(e.target.value)}
                placeholder="Optional angle URL"
              />
            </div>

            <div className="np-field">
              <label htmlFor="np-c2">Gallery Image 2 URL</label>
              <input
                id="np-c2"
                type="url"
                value={productCarouselImg2}
                onChange={(e) => setProductCarouselImg2(e.target.value)}
                placeholder="Optional angle URL"
              />
            </div>

            <div className="np-field full">
              <label htmlFor="np-c3">Gallery Image 3 URL</label>
              <input
                id="np-c3"
                type="url"
                value={productCarouselImg3}
                onChange={(e) => setProductCarouselImg3(e.target.value)}
                placeholder="Optional angle URL"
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
              <label htmlFor="np-cat">Category</label>
              <select
                id="np-cat"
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
                <label htmlFor="np-new-cat">New Category Name</label>
                <input
                  id="np-new-cat"
                  type="text"
                  value={productNewCategory}
                  onChange={(e) => setProductNewCategory(e.target.value)}
                  placeholder="e.g. Home-Decor"
                  required
                />
              </div>
            )}

            <div className="np-field">
              <label htmlFor="np-price">Price (₹)</label>
              <input
                id="np-price"
                type="number"
                min="1"
                value={productPrice}
                onChange={(e) => setProductPrice(e.target.value)}
                placeholder="1999"
                required
              />
            </div>

            <div className="np-field">
              <label htmlFor="np-discount">Discount (%)</label>
              <input
                id="np-discount"
                type="number"
                min="0"
                max="95"
                value={productDiscount}
                onChange={(e) => setProductDiscount(e.target.value)}
              />
            </div>

            <div className="np-field">
              <label htmlFor="np-stock">Stock Units</label>
              <input
                id="np-stock"
                type="number"
                min="0"
                value={productStock}
                onChange={(e) => setProductStock(e.target.value)}
              />
            </div>
          </div>

          <button type="submit" className="np-submit-btn" disabled={submitting}>
            <BsPlusCircle /> {submitting ? "Publishing..." : "Publish Product"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default NewProduct;
