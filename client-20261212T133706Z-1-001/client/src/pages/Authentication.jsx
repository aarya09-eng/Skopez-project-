import React, { useState } from "react";
import { BsBag, BsCheckCircleFill } from "react-icons/bs";
import "../styles/Authentication.css";
import Login from "../components/Login";
import Register from "../components/Register";

const Authentication = () => {
  const [isLogin, setIsLogin] = useState(true);

  return (
    <div className="AuthenticatePage">
      <div className="auth-shell">
        <div className="auth-showcase">
          <div className="auth-showcase__brand">
            <span className="auth-brand-mark">
              <BsBag />
            </span>
            <span>ShopEZ</span>
          </div>

          <h1>Smart shopping, effortlessly organized.</h1>
          <p>
            Access personalized order tracking, one-tap cart checkout, and real-time flash deals across every department.
          </p>

          <ul className="auth-showcase__list">
            <li><BsCheckCircleFill /> Curated catalog across 5+ departments</li>
            <li><BsCheckCircleFill /> Instant cart sync &amp; express 5-day delivery</li>
            <li><BsCheckCircleFill /> Role-based Customer &amp; Admin console</li>
          </ul>
        </div>

        <div className="auth-panel">
          <div className="auth-tabs">
            <button
              type="button"
              className={isLogin ? "active" : ""}
              onClick={() => setIsLogin(true)}
            >
              Sign In
            </button>
            <button
              type="button"
              className={!isLogin ? "active" : ""}
              onClick={() => setIsLogin(false)}
            >
              Create Account
            </button>
          </div>

          {isLogin ? (
            <Login setIsLogin={setIsLogin} />
          ) : (
            <Register setIsLogin={setIsLogin} />
          )}
        </div>
      </div>
    </div>
  );
};

export default Authentication;
