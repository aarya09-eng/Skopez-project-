import React, { useContext, useState } from "react";
import { BsEye, BsEyeSlash } from "react-icons/bs";
import { GeneralContext } from "../context/GeneralContext";

const Login = ({ setIsLogin }) => {
  const { email, setEmail, password, setPassword, login } =
    useContext(GeneralContext);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    await login();
    setSubmitting(false);
  };

  const handleDemoLogin = async (demoEmail, demoPass) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setSubmitting(true);
    await login({ email: demoEmail, password: demoPass });
    setSubmitting(false);
  };

  return (
    <form className="authForm" onSubmit={handleLogin}>
      <div className="authForm__header">
        <h2>Welcome back</h2>
        <p>Sign in with your ShopEZ email and password</p>
      </div>

      <div className="auth-field">
        <label htmlFor="loginEmail">Email address</label>
        <input
          id="loginEmail"
          type="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </div>

      <div className="auth-field">
        <label htmlFor="loginPassword">Password</label>
        <div className="auth-password-wrap">
          <input
            id="loginPassword"
            type={showPassword ? "text" : "password"}
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <button
            type="button"
            className="auth-eye-btn"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? <BsEyeSlash /> : <BsEye />}
          </button>
        </div>
      </div>

      <button type="submit" className="auth-submit-btn" disabled={submitting}>
        {submitting ? "Signing in..." : "Sign In"}
      </button>

      <div className="auth-demo-box">
        <span>Quick Demo Access</span>
        <div className="auth-demo-actions">
          <button
            type="button"
            disabled={submitting}
            onClick={() => handleDemoLogin("customer@shopez.com", "customer123")}
          >
            Demo Customer
          </button>
          <button
            type="button"
            disabled={submitting}
            onClick={() => handleDemoLogin("admin@shopez.com", "admin123")}
          >
            Demo Admin
          </button>
        </div>
      </div>

      <p className="auth-switch">
        New to ShopEZ?{" "}
        <span onClick={() => setIsLogin(false)}>Create an account</span>
      </p>
    </form>
  );
};

export default Login;
