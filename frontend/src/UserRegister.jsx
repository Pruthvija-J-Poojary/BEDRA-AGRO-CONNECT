
import React, { useState } from "react";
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
   USER REGISTER
============================================================ */

const UserRegister = () => {

  const navigate = useNavigate();


  /* ==========================================================
     FORM STATE
  ========================================================== */

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");


  /* ==========================================================
     UI STATE
  ========================================================== */

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);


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
        ?.scrollIntoView({
          behavior: "smooth",
        });
    }, 100);
  };

  const handleServices = () => {
    navigate("/");

    setTimeout(() => {
      document
        .getElementById("services")
        ?.scrollIntoView({
          behavior: "smooth",
        });
    }, 100);
  };

  const handleWhy = () => {
    navigate("/");

    setTimeout(() => {
      document
        .getElementById("why")
        ?.scrollIntoView({
          behavior: "smooth",
        });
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
     REGISTER
  ========================================================== */

  const handleRegister = async (event) => {

    event.preventDefault();

    setError("");
    setSuccess("");


    /* ========================================================
       CLEAN VALUES
    ======================================================== */

    const cleanFullName =
      fullName.trim();

    const cleanEmail =
      email.trim().toLowerCase();


    /* ========================================================
       VALIDATION
    ======================================================== */

    if (!cleanFullName) {
      setError(
        "Please enter your full name."
      );

      return;
    }

    if (cleanFullName.length < 2) {
      setError(
        "Full name must contain at least 2 characters."
      );

      return;
    }

    if (!cleanEmail) {
      setError(
        "Please enter your email."
      );

      return;
    }

    if (!password) {
      setError(
        "Please enter a password."
      );

      return;
    }

    if (password.length < 6) {
      setError(
        "Password must contain at least 6 characters."
      );

      return;
    }

    if (!confirmPassword) {
      setError(
        "Please confirm your password."
      );

      return;
    }

    if (password !== confirmPassword) {
      setError(
        "Passwords do not match."
      );

      return;
    }


    /* ========================================================
       SEND REQUEST
    ======================================================== */

    try {

      setLoading(true);

      console.log(
        "REGISTER DATA:",
        {
          fullName: cleanFullName,
          email: cleanEmail,
        }
      );


      const response = await fetch(
        `${API_BASE}/users/register`,
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            fullName: cleanFullName,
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

      console.log(
        "REGISTER RESPONSE:",
        data
      );


      /* ======================================================
         ERROR
      ====================================================== */

      if (!response.ok) {
        throw new Error(
          data.message ||
          "Registration failed."
        );
      }


      /* ======================================================
         IMPORTANT
         
         Do NOT automatically create a logged-in session.
         User must login after registration.
      ====================================================== */

      clearCustomerSession();


      /* ======================================================
         SUCCESS
      ====================================================== */

      setSuccess(
        "Registration successful! Please login."
      );


      /* ======================================================
         CLEAR FORM
      ====================================================== */

      setFullName("");
      setEmail("");
      setPassword("");
      setConfirmPassword("");


      /* ======================================================
         GO TO LOGIN
      ====================================================== */

      setTimeout(() => {

        navigate(
          "/user-login",
          {
            replace: true,
          }
        );

      }, 1000);


    } catch (error) {

      console.error(
        "Registration error:",
        error
      );

      setError(
        error.message ||
        "Unable to register. Please try again."
      );

    } finally {

      setLoading(false);

    }
  };


  /* ==========================================================
     GO TO LOGIN
  ========================================================== */

  const handleLogin = () => {

    clearCustomerSession();

    navigate(
      "/user-login"
    );
  };


  /* ==========================================================
     FOOTER SHOP
  ========================================================== */

  const handleFooterShop = () => {

    clearCustomerSession();

    navigate(
      "/user-login",
      {
        state: {
          mode: "login",
          fromShop: true,
        },
      }
    );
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
          MAIN REGISTER AREA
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
              className="auth-tab"
              onClick={handleLogin}
              disabled={loading}
            >
              Login
            </button>

            <button
              type="button"
              className="auth-tab active"
              disabled
            >
              Register
            </button>

          </div>


          {/* FORM CONTAINER */}

          <div className="auth-form-container">

            <h2 className="form-title">
              Create Account
            </h2>

            <p className="subtitle">
              Register to shop fresh products.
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


            {/* SUCCESS */}

            {success && (
              <div
                className="auth-message success-message"
                role="status"
              >
                ✅ {success}
              </div>
            )}


            {/* REGISTRATION FORM */}

            <form
              className="login-form"
              onSubmit={handleRegister}
            >


              {/* FULL NAME */}

              <div className="input-group">

                <label htmlFor="register-full-name">
                  Full Name
                </label>

                <input
                  id="register-full-name"
                  name="fullName"
                  type="text"
                  placeholder="Enter your full name"
                  value={fullName}
                  onChange={(event) =>
                    setFullName(
                      event.target.value
                    )
                  }
                  disabled={loading}
                  autoComplete="name"
                  required
                />

              </div>


              {/* EMAIL */}

              <div className="input-group">

                <label htmlFor="register-email">
                  Email Address
                </label>

                <input
                  id="register-email"
                  name="email"
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(event) =>
                    setEmail(
                      event.target.value
                    )
                  }
                  disabled={loading}
                  autoComplete="email"
                  required
                />

              </div>


              {/* PASSWORD */}

              <div className="input-group">

                <label htmlFor="register-password">
                  Password
                </label>

                <input
                  id="register-password"
                  name="password"
                  type="password"
                  placeholder="Create password"
                  value={password}
                  onChange={(event) =>
                    setPassword(
                      event.target.value
                    )
                  }
                  disabled={loading}
                  autoComplete="new-password"
                  minLength={6}
                  required
                />

              </div>


              {/* CONFIRM PASSWORD */}

              <div className="input-group">

                <label htmlFor="confirm-password">
                  Confirm Password
                </label>

                <input
                  id="confirm-password"
                  name="confirmPassword"
                  type="password"
                  placeholder="Confirm password"
                  value={confirmPassword}
                  onChange={(event) =>
                    setConfirmPassword(
                      event.target.value
                    )
                  }
                  disabled={loading}
                  autoComplete="new-password"
                  minLength={6}
                  required
                />

              </div>


              {/* REGISTER BUTTON */}

              <button
                type="submit"
                className="auth-submit-button"
                disabled={loading}
              >
                {loading
                  ? "CREATING ACCOUNT..."
                  : "REGISTER"}
              </button>

            </form>


            {/* LOGIN LINK */}

            <p className="switch-text">

              Already have an account?{" "}

              <button
                type="button"
                className="switch-button"
                onClick={handleLogin}
                disabled={loading}
              >
                Login
              </button>

            </p>


            {/* HOME */}

            <button
              type="button"
              className="back-home-button"
              onClick={handleHome}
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


        {/* COPYRIGHT */}

        <div className="login-footer-bottom">
          © 2026 Bedra Agro Connect. All rights reserved.
        </div>

      </footer>

    </div>
  );
};

export default UserRegister;
