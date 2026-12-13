import React from "react";
import { useNavigate } from "react-router-dom";
import { BsBag, BsShieldCheck, BsTruck, BsArrowReturnLeft } from "react-icons/bs";
import "../styles/Footer.css";

const Footer = () => {
  const navigate = useNavigate();

  return (
    <footer className="Footer">
      <div className="footer-inner">
        <div className="footer-top">
          <div className="footer-brand-col">
            <div className="footer-brand" onClick={() => navigate("/")}>
              <span className="footer-brand__mark">
                <BsBag />
              </span>
              <h4>ShopEZ</h4>
            </div>
            <p className="footer-tagline">
              Thoughtfully curated essentials across fashion, tech, mobiles, pantry, and active gear—delivered fast across India.
            </p>
            <div className="footer-perks">
              <span><BsTruck /> Express 5-Day Delivery</span>
              <span><BsShieldCheck /> 100% Secure Payments</span>
              <span><BsArrowReturnLeft /> Easy Returns</span>
            </div>
          </div>

          <div className="footer-body">
            <div>
              <h6>Explore</h6>
              <ul>
                <li onClick={() => navigate("/")}>Home</li>
                <li onClick={() => navigate("/category/Fashion")}>Fashion</li>
                <li onClick={() => navigate("/category/Electronics")}>Electronics</li>
                <li onClick={() => navigate("/category/mobiles")}>Mobiles</li>
              </ul>
            </div>

            <div>
              <h6>Departments</h6>
              <ul>
                <li onClick={() => navigate("/category/Groceries")}>Groceries</li>
                <li onClick={() => navigate("/category/Sports-Equipment")}>Sports Equipment</li>
                <li
                  onClick={() => {
                    navigate("/");
                    setTimeout(() => {
                      document.getElementById("products-body")?.scrollIntoView({ behavior: "smooth" });
                    }, 80);
                  }}
                >
                  All Products
                </li>
              </ul>
            </div>

            <div>
              <h6>Account</h6>
              <ul>
                <li onClick={() => navigate("/profile")}>My Profile</li>
                <li onClick={() => navigate("/profile")}>Order History</li>
                <li onClick={() => navigate("/cart")}>Shopping Cart</li>
                <li onClick={() => navigate("/auth")}>Sign In / Register</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <p>&copy; {new Date().getFullYear()} ShopEZ. Crafted for seamless everyday shopping.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
