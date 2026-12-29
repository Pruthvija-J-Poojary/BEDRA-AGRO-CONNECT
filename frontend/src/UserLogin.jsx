
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Login.css";

const API_BASE = "http://localhost:5000/api";

/* ============================================================
   CLEAR CUSTOMER SESSION
============================================================ */

const clearCustomerSession = () => {
  localStorage.removeItem("user");
  localStorage.removeItem("userToken");
  localStorage.removeItem("user_logged_in");
};


/* ============================================================
   USER LOGIN
============================================================ */

function UserLogin() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");


  /* ==========================================================
     PAGE LOAD
  ========================================================== */

  useEffect(() => {
    clearCustomerSession();

    setEmail("");
    setPassword("");
    setError("");
  }, []);


  /* ==========================================================
     HEADER NAVIGATION
  ========================================================== */

  const handleHome = () => {
    clearCustomerSession();
    navigate("/");
  };

  const handleAbout = () => {
    navigate("/");
    setTimeout(() => {
      document
        .getElementById("about")
        ?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  };

  const handleServices = () => {
    navigate("/");
    setTimeout(() => {
      document
        .getElementById("services")
        ?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  };

  const handleWhy = () => {
    navigate("/");
    setTimeout(() => {
      document
        .getElementById("why")
        ?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  };

  const handleShop = () => {
    clearCustomerSession();

    navigate("/user-login", {
      state: {
        mode: "login",
        fromShop: true,
      },
    });
  };


  /* ==========================================================
     LOGIN
  ========================================================== */

  const handleLogin = async (event) => {
    event.preventDefault();

    setError("");

    const cleanEmail = email.trim().toLowerCase();


    /* ========================================================
       VALIDATION
    ======================================================== */

    if (!cleanEmail) {
      setError("Please enter your email.");
      return;
    }

    if (!password) {
      setError("Please enter your password.");
      return;
    }


    /* ========================================================
       API REQUEST
    ======================================================== */

    try {
      setLoading(true);

      clearCustomerSession();

      const response = await fetch(
        `${API_BASE}/users/login`,
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            email: cleanEmail,
            password: password,
          }),
        }
      );


      /* ======================================================
         READ RESPONSE
      ====================================================== */

      let data = {};

      try {
        data = await response.json();
      } catch {
        data = {};
      }

      console.log("LOGIN RESPONSE:", data);


      /* ======================================================
         CHECK RESPONSE
      ====================================================== */

      if (!response.ok) {
        throw new Error(
          data.message ||
          "Invalid email or password."
        );
      }


      /* ======================================================
         CHECK TOKEN
      ====================================================== */

      if (!data.token) {
        throw new Error(
          "Login failed: token was not received."
        );
      }


      /* ======================================================
         CHECK USER
      ====================================================== */

      if (!data.user) {
        throw new Error(
          "Login failed: user data was not received."
        );
      }

      if (!data.user.email) {
        throw new Error(
          "Login failed: invalid user data."
        );
      }


      /* ======================================================
         SAVE SESSION
      ====================================================== */

      localStorage.setItem(
        "userToken",
        data.token
      );

      localStorage.setItem(
        "user",
        JSON.stringify(data.user)
      );

      localStorage.setItem(
        "user_logged_in",
        "true"
      );


      console.log(
        "CURRENT LOGGED-IN USER:",
        data.user
      );


      /* ======================================================
         GO TO ECOMMERCE
      ====================================================== */

      navigate("/ecommerce", {
        replace: true,
      });

    } catch (error) {

      console.error(
        "LOGIN ERROR:",
        error
      );

      setError(
        error.message ||
        "Login failed."
      );

      clearCustomerSession();

    } finally {
      setLoading(false);
    }
  };


  /* ==========================================================
     REGISTER
  ========================================================== */

  const handleRegister = () => {
    clearCustomerSession();

    navigate("/user-register");
  };


  /* ==========================================================
     BACK HOME
  ========================================================== */

  const handleBackHome = () => {
    clearCustomerSession();

    navigate("/");
  };


  /* ==========================================================
     FOOTER SHOP
  ========================================================== */

  const handleFooterShop = () => {
    clearCustomerSession();

    navigate("/user-login", {
      state: {
        mode: "login",
        fromShop: true,
      },
    });
  };


  /* ==========================================================
     RENDER
  ========================================================== */

  return (
    <div className="login-page">

      {/* ======================================================
          HEADER
      ====================================================== */}

      <header className="login-navbar">

        <div className="login-navbar-inner">

          {/* LOGO */}

          <button
            type="button"
            className="login-logo"
            onClick={handleHome}
          >
            
            <span className="login-logo-text">
              Bedra Agro Connect
            </span>
          </button>


          {/* NAVIGATION */}

          <nav className="login-nav-links">

            <li>
              <button
                type="button"
                onClick={handleHome}
              >
                Home
              </button>
            </li>

            <li>
              <button
                type="button"
                onClick={handleAbout}
              >
                About
              </button>
            </li>

            <li>
              <button
                type="button"
                onClick={handleServices}
              >
                Services
              </button>
            </li>

            <li>
              <button
                type="button"
                onClick={handleWhy}
              >
                Why Us
              </button>
            </li>

          </nav>


          {/* SHOP */}

          <button
            type="button"
            className="login-shop-btn"
            onClick={handleShop}
          >
            <span>🛒</span>
            Shop Now
          </button>

        </div>

      </header>


      {/* ======================================================
          MAIN LOGIN AREA
      ====================================================== */}

      <main className="login-main">

        <div className="login-content">

          {/* BRAND */}

          <div className="brand-section">

            

            <h1 className="brand-title">
              Bedra FarmHub
            </h1>

            <p className="brand-subtitle">
              Connect directly with farmers
            </p>

          </div>


          {/* TABS */}

          <div className="auth-tabs">

            <button
              type="button"
              className="auth-tab active"
              disabled
            >
              Login
            </button>

            <button
              type="button"
              className="auth-tab"
              onClick={handleRegister}
              disabled={loading}
            >
              Register
            </button>

          </div>


          {/* FORM */}

          <div className="auth-form-container">

            <h2 className="form-title">
              Welcome Back
            </h2>

            <p className="subtitle">
              Login to continue shopping fresh farm products.
            </p>


            {/* ERROR */}

            {error && (
              <div
                className="auth-message error-message"
                role="alert"
              >
                ⚠️ {error}
              </div>
            )}


            {/* LOGIN FORM */}

            <form
              className="login-form"
              onSubmit={handleLogin}
            >

              {/* EMAIL */}

              <div className="input-group">

                <label htmlFor="login-email">
                  Email Address
                </label>

                <input
                  id="login-email"
                  name="customer-email"
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(event) =>
                    setEmail(event.target.value)
                  }
                  autoComplete="email"
                  disabled={loading}
                  required
                />

              </div>


              {/* PASSWORD */}

              <div className="input-group">

                <label htmlFor="login-password">
                  Password
                </label>

                <input
                  id="login-password"
                  name="customer-password"
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(event) =>
                    setPassword(event.target.value)
                  }
                  autoComplete="current-password"
                  disabled={loading}
                  required
                />

              </div>


              {/* LOGIN BUTTON */}

              <button
                type="submit"
                className="auth-submit-button"
                disabled={loading}
              >
                {loading
                  ? "LOGGING IN..."
                  : "LOGIN"}
              </button>

            </form>


            {/* REGISTER */}

            <p className="switch-text">

              Don't have an account?{" "}

              <button
                type="button"
                className="switch-button"
                onClick={handleRegister}
                disabled={loading}
              >
                Create Account
              </button>

            </p>


            {/* HOME */}

            <button
              type="button"
              className="back-home-button"
              onClick={handleBackHome}
              disabled={loading}
            >
              ← Back to Home
            </button>

          </div>

        </div>

      </main>


      {/* ======================================================
          FOOTER
      ====================================================== */}

      <footer className="login-footer">

        <div className="login-footer-grid">

          {/* BRAND */}

          <div className="login-footer-box">

            <div className="login-footer-logo">

              

              <span>
                Bedra Agro Connect
              </span>

            </div>

            <p>
              Connecting consumers directly with farmers
              for fresh, quality and farm-direct products.
            </p>

          </div>


          {/* QUICK LINKS */}

          <div className="login-footer-box">

            <h3>
              Quick Links
            </h3>

            <button
              type="button"
              onClick={handleHome}
            >
              Home
            </button>

            <button
              type="button"
              onClick={handleAbout}
            >
              About
            </button>

            <button
              type="button"
              onClick={handleServices}
            >
              Services
            </button>

            <button
              type="button"
              onClick={handleWhy}
            >
              Why Choose Us
            </button>

          </div>


          {/* CONTACT */}

          <div className="login-footer-box">

            <h3>
              Contact
            </h3>

            <p>
              📍 Bedra, Karnataka
            </p>

            <p>
              📧 support@bedrafarmhub.com
            </p>

            <p>
              📞 +91 00000 00000
            </p>

            <button
              type="button"
              onClick={handleFooterShop}
            >
              Shop Fresh Products →
            </button>

          </div>

        </div>


        <div className="login-footer-bottom">
          © 2026 Bedra Agro Connect. All rights reserved.
        </div>

      </footer>

    </div>
  );
}

export default UserLogin;

