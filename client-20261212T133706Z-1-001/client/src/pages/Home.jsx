import React, { useEffect, useState } from "react";
import "../styles/Home.css";
import DefaultBanner from "../images/home-banner-2.png";
import Products from "../components/Products";
import Footer from "../components/Footer";
import FlashSale from "../components/FlashSale";
import { useNavigate } from "react-router-dom";
import { BsArrowRight, BsShieldCheck, BsTruck, BsLightningCharge, BsAward } from "react-icons/bs";
import axios, { API_BASE_URL, handleImageError } from "../utils/api";

const CATEGORY_CARDS = [
  {
    slug: "Fashion",
    label: "Fashion",
    sub: "Apparel & Footwear",
    img: "https://images.unsplash.com/photo-1483985988635-76728e1935b8?auto=format&fit=crop&w=600&q=80",
  },
  {
    slug: "Electronics",
    label: "Electronics",
    sub: "Audio & Smart Gear",
    img: "https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=600&q=80",
  },
  {
    slug: "mobiles",
    label: "Mobiles",
    sub: "5G Smartphones",
    img: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=600&q=80",
  },
  {
    slug: "Groceries",
    label: "Groceries",
    sub: "Artisan Pantry",
    img: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80",
  },
  {
    slug: "Sports-Equipment",
    label: "Sports Equipment",
    sub: "Training & Fitness",
    img: "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=600&q=80",
  },
];

const Home = () => {
  const navigate = useNavigate();
  const [bannerImg, setBannerImg] = useState("");

  useEffect(() => {
    const fetchBanner = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/api/banners`);
        if (response.data) {
          setBannerImg(response.data);
        }
      } catch (err) {
        console.error("Failed to fetch banner:", err.message);
      }
    };
    fetchBanner();
  }, []);

  const heroImage = bannerImg || DefaultBanner;

  return (
    <div className="HomePage">
      <section className="home-hero">
        <div className="home-banner">
          <img src={heroImage} alt="ShopEZ Featured Collection" onError={handleImageError} />
          <div className="home-banner__overlay" />
          <div className="home-banner__content">
            <span className="hero-eyebrow">New Season Arrivals</span>
            <h1>Curated essentials for modern living.</h1>
            <p>
              Explore flagship electronics, tailored apparel, fresh pantry staples, and training gear with fast delivery and transparent savings.
            </p>
            <div className="hero-actions">
              <button
                type="button"
                className="hero-btn-primary"
                onClick={() => {
                  document.getElementById("products-body")?.scrollIntoView({ behavior: "smooth" });
                }}
              >
                Shop Catalog <BsArrowRight />
              </button>
              <button
                type="button"
                className="hero-btn-secondary"
                onClick={() => {
                  document.getElementById("flash-deals")?.scrollIntoView({ behavior: "smooth" });
                }}
              >
                <BsLightningCharge /> Flash Deals
              </button>
            </div>
          </div>
        </div>

        <div className="home-trust-strip">
          <div className="trust-item">
            <BsTruck />
            <div>
              <strong>Free Express Delivery</strong>
              <span>On orders above ₹1,000</span>
            </div>
          </div>
          <div className="trust-item">
            <BsShieldCheck />
            <div>
              <strong>Protected Checkout</strong>
              <span>UPI, Cards, Netbanking & COD</span>
            </div>
          </div>
          <div className="trust-item">
            <BsAward />
            <div>
              <strong>Quality Guaranteed</strong>
              <span>Verified brands & genuine stock</span>
            </div>
          </div>
        </div>
      </section>

      <section className="home-categories-section">
        <div className="section-heading">
          <div>
            <span>Browse Departments</span>
            <h2>Shop by Category</h2>
          </div>
        </div>

        <div className="home-categories-container">
          {CATEGORY_CARDS.map((cat) => (
            <div
              className="home-category-card"
              key={cat.slug}
              onClick={() => navigate(`/category/${cat.slug}`)}
            >
              <img src={cat.img} alt={cat.label} onError={handleImageError} />
              <div className="home-category-card__scrim" />
              <div className="home-category-card__label">
                <h5>{cat.label}</h5>
                <span>{cat.sub}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <FlashSale />

      <div id="products-body" />
      <Products category="all" />

      <Footer />
    </div>
  );
};

export default Home;
