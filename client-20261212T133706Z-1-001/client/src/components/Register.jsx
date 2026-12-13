import React, { useContext, useState } from "react";
import { BsEye, BsEyeSlash } from "react-icons/bs";
import { GeneralContext } from "../context/GeneralContext";

const Register = ({ setIsLogin }) => {
  const {
    username,
    setUsername,
    email,
    setEmail,
    password,
    setPassword,
    usertype,
    setUsertype,
    register,
  } = useContext(GeneralContext);

  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [adminSecret, setAdminSecret] = useState("");

  const handleRegister = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    await register({ adminSecret });
    setSubmitting(false);
  };

  return (
    <form className="authForm" onSubmit={handleRegister}>
      <div className="authForm__header">
        <h2>Create your account</h2>
        <p>Start shopping or manage your storefront</p>
      </div>

      <div className="auth-field">
        <label htmlFor="regUsername">Full Name</label>
        <input
          id="regUsername"
          type="text"
          placeholder="e.g. Aarav Sharma"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
        />
      </div>

      <div className="auth-field">
        <label htmlFor="regEmail">Email address</label>
        <input
          id="regEmail"
          type="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </div>

      <div className="auth-field">
        <label htmlFor="regPassword">Password (min 6 characters)</label>
        <div className="auth-password-wrap">
          <input
            id="regPassword"
            type={showPassword ? "text" : "password"}
            placeholder="Create a strong password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={6}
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

      <div className="auth-field">
        <label htmlFor="regUsertype">Account Type</label>
        <select
          id="regUsertype"
          value={usertype}
          onChange={(e) => setUsertype(e.target.value)}
          required
        >
          <option value="customer">Customer</option>
          <option value="admin">Admin</option>
        </select>
      </div>

      {usertype === "admin" && (
        <div className="auth-field">
          <label htmlFor="regAdminSecret">Admin Registration Secret</label>
          <input
            id="regAdminSecret"
            type="password"
            value={adminSecret}
            onChange={(e) => setAdminSecret(e.target.value)}
            placeholder="Enter the configured admin secret"
            required
          />
        </div>
      )}

      <button type="submit" className="auth-submit-btn" disabled={submitting}>
        {submitting ? "Creating account..." : "Create Account"}
      </button>

      <p className="auth-switch">
        Already have an account?{" "}
        <span onClick={() => setIsLogin(true)}>Sign in</span>
      </p>
    </form>
  );
};

export default Register;
