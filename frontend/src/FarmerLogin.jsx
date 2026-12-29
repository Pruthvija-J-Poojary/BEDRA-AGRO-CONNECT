import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./FarmerLogin.css";

const API_BASE = "http://localhost:5000/api";

const FarmerLogin = () => {
  const navigate = useNavigate();

  const [isLogin, setIsLogin] = useState(true);

  // Login fields
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  // Register fields
  const [fullName, setFullName] = useState("");
  const [farmName, setFarmName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Messages
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  // ---------------------------------------------------------
  // SWITCH LOGIN / REGISTER
  // ---------------------------------------------------------

  const switchMode = (mode) => {
    setIsLogin(mode === "login");

    setError("");
    setSuccess("");
  };

  // ---------------------------------------------------------
  // LOGIN
  // ---------------------------------------------------------

  const handleLogin = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!loginEmail || !loginPassword) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(`${API_BASE}/farmers/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: loginEmail,
          password: loginPassword,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Login failed.");
      }

      // Save farmer login information
      if (data.token) {
        localStorage.setItem("farmerToken", data.token);
      }

      if (data.farmer) {
        localStorage.setItem(
          "farmer",
          JSON.stringify(data.farmer)
        );
      }

      localStorage.setItem("farmer_logged_in", "true");

      setSuccess("Login successful. Redirecting...");

      // Go to dashboard
      setTimeout(() => {
        navigate("/farmer-dashboard");
      }, 700);
    } catch (error) {
      console.error("Farmer login error:", error);

      setError(
        error.message || "Unable to login. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // ---------------------------------------------------------
  // REGISTER
  // ---------------------------------------------------------

  const handleRegister = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (
      !fullName ||
      !farmName ||
      !email ||
      !phone ||
      !password ||
      !confirmPassword
    ) {
      setError("Please fill in all the fields.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        `${API_BASE}/farmers/register`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            fullName,
            farmName,
            email,
            phone,
            password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Registration failed."
        );
      }

      setSuccess(
        "Registration successful. You can now login."
      );

      // Clear register form
      setFullName("");
      setFarmName("");
      setEmail("");
      setPhone("");
      setPassword("");
      setConfirmPassword("");

      // Switch to login
      setTimeout(() => {
        setIsLogin(true);
        setSuccess("");
      }, 1200);
    } catch (error) {
      console.error("Farmer registration error:", error);

      setError(
        error.message ||
          "Unable to register. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // ---------------------------------------------------------
  // SHOP NOW
  // ---------------------------------------------------------

  const handleShopNow = () => {
    navigate("/ecommerce");
  };

  // ---------------------------------------------------------
  // HOME
  // ---------------------------------------------------------

  const handleHome = () => {
    navigate("/");
  };

  // ---------------------------------------------------------
  // CHAT
  // ---------------------------------------------------------

  const handleChat = () => {
    alert(
      "Bedra Assistant is available to help you."
    );
  };

  return (
    <div className="farmer-page">

      {/* =====================================================
          HEADER
      ===================================================== */}

      <header className="farmer-navbar">

        <div className="navbar-inner">

          {/* Logo */}

          <button
            type="button"
            className="farmer-logo"
            onClick={handleHome}
          >
            

            <span className="logo-text">
              <strong>Bedra Argo</strong>
              <span>Connect</span>
            </span>
          </button>

          {/* Navigation */}

          <nav className="farmer-nav-links">

            <button
              type="button"
              onClick={handleHome}
            >
              Home
            </button>

            <button
              type="button"
              onClick={() => switchMode("login")}
            >
              Login
            </button>

            <button
              type="button"
              onClick={() => switchMode("register")}
            >
              Register
            </button>

          </nav>

          {/* Shop Button */}

          <button
            type="button"
            className="shop-button"
            onClick={handleShopNow}
          >
            Shop Now
            <span className="shop-arrow">
              →
            </span>
          </button>

        </div>

      </header>

      {/* =====================================================
          MAIN
      ===================================================== */}

      <main className="farmer-main">

        {/* ===================================================
            LEFT PANEL
        =================================================== */}

        <section className="farmer-left">

          <div className="left-pattern"></div>

          <div className="left-content">

            {/* Brand */}

            <div className="brand-small">

             

              <span>
                BEDRA ARGO CONNECT
              </span>

            </div>

            {/* Heading */}

            <div className="eyebrow-wrapper">

              <span className="eyebrow-line"></span>

              <span className="eyebrow">
                FARMER PORTAL
              </span>

            </div>

            <h1>
              Grow Your Farm.
              <br />
              <span>Grow Your Future.</span>
            </h1>

            {/* Description */}

            <p className="left-description">
              Manage your farm products, orders,
              customers and earnings from one simple
              platform.
            </p>

            {/* Features */}

            <div className="left-features">

              <div className="feature-item">
                <span className="feature-icon">
                  ✓
                </span>

                <span>
                  Sell directly to customers
                </span>
              </div>

              <div className="feature-item">
                <span className="feature-icon">
                  ✓
                </span>

                <span>
                  Manage your products easily
                </span>
              </div>

              <div className="feature-item">
                <span className="feature-icon">
                  ✓
                </span>

                <span>
                  Track orders and earnings
                </span>
              </div>

            </div>

          </div>

          

        </section>

        {/* ===================================================
            RIGHT PANEL
        =================================================== */}

        <section className="farmer-right">

          {/* Login/Register Tabs */}

          <div className="auth-switch">

            <button
              type="button"
              className={
                isLogin
                  ? "active-tab"
                  : ""
              }
              onClick={() => switchMode("login")}
            >
              Farmer Login
            </button>

            <button
              type="button"
              className={
                !isLogin
                  ? "active-tab"
                  : ""
              }
              onClick={() => switchMode("register")}
            >
              Create Account
            </button>

          </div>

          {/* =================================================
              LOGIN
          ================================================= */}

          {isLogin ? (

            <div className="auth-container">

              <div className="auth-heading">

                

                <div>
                  <h2>
                    Welcome Back
                  </h2>

                  <p className="auth-description">
                    Login to manage your farm.
                  </p>
                </div>

              </div>

              {error && (
                <div className="error-message">
                  {error}
                </div>
              )}

              {success && (
                <div className="success-message">
                  {success}
                </div>
              )}

              <form
                className="auth-form"
                onSubmit={handleLogin}
              >

                {/* Email */}

                <div className="form-group">

                  <label htmlFor="login-email">
                    Email Address
                  </label>

                  <input
                    id="login-email"
                    type="email"
                    placeholder="Enter your email"
                    value={loginEmail}
                    onChange={(event) =>
                      setLoginEmail(event.target.value)
                    }
                  />

                </div>

                {/* Password */}

                <div className="form-group">

                  <label htmlFor="login-password">
                    Password
                  </label>

                  <input
                    id="login-password"
                    type="password"
                    placeholder="Enter your password"
                    value={loginPassword}
                    onChange={(event) =>
                      setLoginPassword(event.target.value)
                    }
                  />

                </div>

                {/* Submit */}

                <button
                  type="submit"
                  className="submit-button"
                  disabled={loading}
                >
                  {loading
                    ? "Logging in..."
                    : "Login to Farmer Portal"}
                </button>

              </form>

              <p className="switch-text">
                Don't have an account?

                <button
                  type="button"
                  onClick={() =>
                    switchMode("register")
                  }
                >
                  Create Account
                </button>
              </p>

            </div>

          ) : (

            /* =================================================
               REGISTER
            ================================================= */

            <div className="auth-container register-container">

              <div className="auth-heading">

                

                <div>
                  <h2>
                    Create Farmer Account
                  </h2>

                  <p className="auth-description">
                    Join Bedra Argo Connect today.
                  </p>
                </div>

              </div>

              {error && (
                <div className="error-message">
                  {error}
                </div>
              )}

              {success && (
                <div className="success-message">
                  {success}
                </div>
              )}

              <form
                className="auth-form"
                onSubmit={handleRegister}
              >

                {/* Name + Farm */}

                <div className="two-column">

                  <div className="form-group">

                    <label htmlFor="full-name">
                      Full Name
                    </label>

                    <input
                      id="full-name"
                      type="text"
                      placeholder="Your full name"
                      value={fullName}
                      onChange={(event) =>
                        setFullName(event.target.value)
                      }
                    />

                  </div>

                  <div className="form-group">

                    <label htmlFor="farm-name">
                      Farm Name
                    </label>

                    <input
                      id="farm-name"
                      type="text"
                      placeholder="Your farm name"
                      value={farmName}
                      onChange={(event) =>
                        setFarmName(event.target.value)
                      }
                    />

                  </div>

                </div>

                {/* Email */}

                <div className="form-group">

                  <label htmlFor="register-email">
                    Email Address
                  </label>

                  <input
                    id="register-email"
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(event) =>
                      setEmail(event.target.value)
                    }
                  />

                </div>

                {/* Phone */}

                <div className="form-group">

                  <label htmlFor="phone">
                    Phone Number
                  </label>

                  <input
                    id="phone"
                    type="tel"
                    placeholder="Enter your phone number"
                    value={phone}
                    onChange={(event) =>
                      setPhone(event.target.value)
                    }
                  />

                </div>

                {/* Password */}

                <div className="two-column">

                  <div className="form-group">

                    <label htmlFor="register-password">
                      Password
                    </label>

                    <input
                      id="register-password"
                      type="password"
                      placeholder="Create password"
                      value={password}
                      onChange={(event) =>
                        setPassword(event.target.value)
                      }
                    />

                  </div>

                  <div className="form-group">

                    <label htmlFor="confirm-password">
                      Confirm Password
                    </label>

                    <input
                      id="confirm-password"
                      type="password"
                      placeholder="Confirm password"
                      value={confirmPassword}
                      onChange={(event) =>
                        setConfirmPassword(
                          event.target.value
                        )
                      }
                    />

                  </div>

                </div>

                {/* Terms */}

                <p className="terms">
                  By creating an account, you agree
                  to use Bedra Argo Connect responsibly
                  and provide accurate information.
                </p>

                {/* Submit */}

                <button
                  type="submit"
                  className="submit-button"
                  disabled={loading}
                >
                  {loading
                    ? "Creating Account..."
                    : "Create Farmer Account"}
                </button>

              </form>

              <p className="switch-text">
                Already have an account?

                <button
                  type="button"
                  onClick={() =>
                    switchMode("login")
                  }
                >
                  Login
                </button>
              </p>

            </div>

          )}

        </section>

      </main>

      {/* =====================================================
          FOOTER
      ===================================================== */}

      <footer className="farmer-footer">

        <div className="footer-inner">

          <div className="footer-logo">

            

            <div>
              <strong>
                Bedra Argo Connect
              </strong>

              <small>
                Connecting farmers directly
              </small>
            </div>

          </div>

          <div className="footer-links">

            <button
              type="button"
              onClick={handleHome}
            >
              Home
            </button>

            <button
              type="button"
              onClick={handleShopNow}
            >
              Shop
            </button>

            <button
              type="button"
              onClick={() =>
                alert(
                  "Contact: info@bedrafarmhub.com"
                )
              }
            >
              Contact
            </button>

          </div>

          <p className="footer-copy">
            © 2026 Bedra Argo Connect
          </p>

        </div>

      </footer>

      {/* =====================================================
          CHAT BUTTON
      ===================================================== */}

      <button
        type="button"
        className="chat-button"
        title="Bedra Assistant"
        onClick={handleChat}
      >
        💬
      </button>

    </div>
  );
};

export default FarmerLogin;