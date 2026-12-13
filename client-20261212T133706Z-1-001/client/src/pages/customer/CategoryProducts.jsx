import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import { BsArrowLeft } from "react-icons/bs";
import Footer from "../../components/Footer";
import Products from "../../components/Products";
import "../../styles/CategoryProducts.css";

const CategoryProducts = () => {
  const { category } = useParams();
  const navigate = useNavigate();

  return (
    <div className="categoryProducts-page">
      <div className="categoryProducts-hero">
        <button
          type="button"
          className="category-back-btn"
          onClick={() => navigate("/")}
        >
          <BsArrowLeft /> All Departments
        </button>
        <h2>{category}</h2>
        <p>Explore curated products, top deals, and verified items in {category}.</p>
      </div>

      <Products category={category} />

      <Footer />
    </div>
  );
};

export default CategoryProducts;
