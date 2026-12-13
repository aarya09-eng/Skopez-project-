import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { BsLightningChargeFill, BsArrowRight } from "react-icons/bs";
import "../styles/FlashSale.css";
import axios, {
  API_BASE_URL,
  formatCurrency,
  getDiscountedPrice,
  handleImageError,
} from "../utils/api";

const FlashSale = () => {
  const navigate = useNavigate();
  const [deals, setDeals] = useState([]);

  useEffect(() => {
    const fetchDeals = async () => {
      try {
        const res = await axios.get(`${API_BASE_URL}/api/products/fetch-products`);
        const list = Array.isArray(res.data) ? res.data : [];
        const sortedDeals = [...list]
          .filter((p) => Number(p.discount) > 0)
          .sort((a, b) => (b.discount || 0) - (a.discount || 0))
          .slice(0, 6);
        setDeals(sortedDeals);
      } catch (err) {
        console.error("FlashSale fetch error:", err);
      }
    };
    fetchDeals();
  }, []);

  if (deals.length === 0) return null;

  return (
    <section className="flashSaleContainer" id="flash-deals">
      <div className="flashSale-header">
        <div className="flashSale-title">
          <span className="flash-pill">
            <BsLightningChargeFill /> Limited Time Offers
          </span>
          <h3>Flash Deals</h3>
        </div>
        <button
          type="button"
          className="flash-view-all"
          onClick={() => {
            document.getElementById("products-body")?.scrollIntoView({ behavior: "smooth" });
          }}
        >
          Browse all deals <BsArrowRight />
        </button>
      </div>

      <div className="flashSale-body">
        {deals.map((item) => {
          const finalPrice = getDiscountedPrice(item.price, item.discount);
          return (
            <div
              className="flashSaleCard"
              key={item._id}
              onClick={() => navigate(`/product/${item._id}`)}
            >
              <div className="flashSaleCard__media">
                <img
                  src={item.mainImg}
                  alt={item.title}
                  onError={handleImageError}
                />
                <span className="flashSaleCard__badge tabular-nums">
                  -{item.discount}%
                </span>
              </div>
              <div className="flashSaleCard-data">
                <span className="flashSaleCard__cat">{item.category}</span>
                <h6>{item.title}</h6>
                <p>{item.description}</p>
                <div className="flashSaleCard__pricing tabular-nums">
                  <strong>{formatCurrency(finalPrice)}</strong>
                  <s>{formatCurrency(item.price)}</s>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default FlashSale;
