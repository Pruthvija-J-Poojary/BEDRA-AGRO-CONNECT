
import React from "react";
import { useNavigate } from "react-router-dom";
import "./index.css";

const services = [
  {
    title: "Fresh Vegetables",
    icon: "🥦",
    description:
      "Buy farm-fresh vegetables directly from local farmers at affordable prices.",
  },
  {
    title: "Fresh Fruits",
    icon: "🍎",
    description:
      "Seasonal and naturally grown fruits delivered directly from farms.",
  },
  {
    title: "Dairy Products",
    icon: "🥛",
    description:
      "Fresh milk, curd, butter and dairy products from trusted farmers.",
  },
  {
    title: "Organic Products",
    icon: "🌿",
    description:
      "100% organic food products cultivated using eco-friendly farming methods.",
  },
  {
    title: "Secure Payments",
    icon: "💳",
    description:
      "Easy and secure online payment options for hassle-free shopping.",
  },
];

/* ============================================================
   CLEAR OLD CUSTOMER LOGIN
   ============================================================ */

const clearCustomerSession = () => {
  localStorage.removeItem("user");
  localStorage.removeItem("userToken");
  localStorage.removeItem("user_logged_in");
};

function Home() {
  const navigate = useNavigate();

  /* ============================================================
     CUSTOMER LOGIN
     ============================================================ */

  const handleLogin = () => {
    // Remove old user's login information
    clearCustomerSession();

    // Open login page
    navigate("/user-login", {
      state: {
        mode: "login",
      },
    });
  };

  /* ============================================================
     FARMER LOGIN
     ============================================================ */

  const handleFarmerLogin = () => {
    navigate("/farmer-login");
  };

  /* ============================================================
     SHOP NOW
     ============================================================ */

  const handleShopNow = () => {
    /*
      IMPORTANT:

      Shop Now should NEVER directly open Ecommerce.

      First:
      1. Remove old customer session.
      2. Open User Login.
      3. After successful login, UserLogin.jsx
         will redirect to /ecommerce.
    */

    clearCustomerSession();

    navigate("/user-login", {
      state: {
        mode: "login",
        fromShop: true,
      },
    });
  };

  /* ============================================================
     SCROLL TO HOME
     ============================================================ */

  const handleHomeClick = () => {
    document.getElementById("home")?.scrollIntoView({
      behavior: "smooth",
    });
  };

  return (
    <div className="home">

      {/* ========================================================
          NAVIGATION BAR
      ======================================================== */}

      <nav className="home-navbar">
        <div className="home-navbar-inner">

          {/* LOGO */}

          <button
            type="button"
            className="home-logo"
            onClick={handleHomeClick}
          >
            

            <span className="home-logo-text">
              Bedra Argo Connect
            </span>
          </button>

          {/* NAVIGATION LINKS */}

          <ul className="home-nav-links">

            <li>
              <a href="#home">
                Home
              </a>
            </li>

            <li>
              <a href="#about">
                About
              </a>
            </li>

            <li>
              <a href="#services">
                Services
              </a>
            </li>

            <li>
              <a href="#why">
                Why Us
              </a>
            </li>

            <li>
              <button
                type="button"
                className="home-shop-btn"
                onClick={handleShopNow}
              >
                Shop Now
                <span>→</span>
              </button>
            </li>

          </ul>
        </div>
      </nav>

      {/* ========================================================
          HERO SECTION
      ======================================================== */}

      <section
        className="home-hero"
        id="home"
      >

        <div className="home-hero-overlay"></div>

        <div className="home-hero-content">

          <span className="home-hero-label">
            🌱 FARM FRESH • DIRECT FROM FARMERS
          </span>

          <h1>
            Fresh From
            <br />
            <span>Bedra Farms</span>
            <br />
            To Your Home
          </h1>

          <p>
            Bedra Argo Connect connects local farmers directly
            with customers, ensuring fresh products, fair prices
            and better income for farmers.
          </p>

          <div className="home-hero-buttons">

            <button
              type="button"
              className="home-login-btn"
              onClick={handleLogin}
            >
              Login as Customer
            </button>

            <button
              type="button"
              className="home-farmer-btn"
              onClick={handleFarmerLogin}
            >
              Login as Farmer
            </button>

          </div>

        </div>
      </section>

      {/* ========================================================
          ABOUT SECTION
      ======================================================== */}

      <section
        className="home-section home-about"
        id="about"
      >

        <div className="home-section-heading">

          <span>
            ABOUT US
          </span>

          <h2>
            About Bedra Argo Connect
          </h2>

          <p>
            Bedra Argo Connect is an agricultural marketplace
            where farmers sell directly to customers without
            middlemen. Customers receive fresh, organic products
            at affordable prices.
          </p>

        </div>

        <div className="home-about-cards">

          <div className="home-about-card">

            <div className="home-card-icon">
              🌱
            </div>

            <h3>
              Our Mission
            </h3>

            <p>
              Empower farmers using technology and build a
              transparent marketplace.
            </p>

          </div>

          <div className="home-about-card">

            <div className="home-card-icon">
              🎯
            </div>

            <h3>
              Our Vision
            </h3>

            <p>
              Become India's most trusted farmer-to-customer
              marketplace.
            </p>

          </div>

          <div className="home-about-card">

            <div className="home-card-icon">
              🤝
            </div>

            <h3>
              Our Goal
            </h3>

            <p>
              Increase farmers' income while delivering
              quality food.
            </p>

          </div>

        </div>
      </section>

      {/* ========================================================
          SERVICES SECTION
      ======================================================== */}

      <section
        className="home-section home-services"
        id="services"
      >

        <div className="home-section-heading">

          <span>
            WHAT WE OFFER
          </span>

          <h2>
            Our Services
          </h2>

          <p>
            Everything you need to connect with farmers
            and enjoy fresh agricultural products.
          </p>

        </div>

        <div className="home-service-grid">

          {services.map((service) => (
            <div
              className="home-service-card"
              key={service.title}
            >

              <div className="home-service-icon">
                {service.icon}
              </div>

              <h3>
                {service.title}
              </h3>

              <p>
                {service.description}
              </p>

            </div>
          ))}

        </div>
      </section>

      {/* ========================================================
          WHY CHOOSE US
      ======================================================== */}

      <section
        className="home-section home-why"
        id="why"
      >

        <div className="home-section-heading">

          <span>
            WHY BEDRA ARGO CONNECT
          </span>

          <h2>
            Why Choose Us?
          </h2>

          <p>
            We make farming and shopping simpler,
            fairer and more connected.
          </p>

        </div>

        <div className="home-why-grid">

          <div className="home-why-card">

            <div className="home-why-icon">
              👨‍🌾
            </div>

            <h3>
              Direct Farmers
            </h3>

            <p>
              Buy directly from farmers without middlemen.
            </p>

          </div>

          <div className="home-why-card">

            <div className="home-why-icon">
              🥬
            </div>

            <h3>
              Fresh Products
            </h3>

            <p>
              Fresh agricultural products from local farms.
            </p>

          </div>

          <div className="home-why-card">

            <div className="home-why-icon">
              💰
            </div>

            <h3>
              Affordable Prices
            </h3>

            <p>
              Fair prices for customers and farmers.
            </p>

          </div>

          <div className="home-why-card">

            <div className="home-why-icon">
              🚚
            </div>

            <h3>
              Fast Delivery
            </h3>

            <p>
              Get your farm products delivered to your doorstep.
            </p>

          </div>

        </div>
      </section>

      {/* ========================================================
          FOOTER
      ======================================================== */}

      <footer className="home-footer">

        <div className="home-footer-grid">

          <div className="home-footer-box">

            <div className="home-footer-logo">
              

              <span>
                Bedra Argo Connect
              </span>
            </div>

            <p>
              Connecting farmers and customers through
              technology.
            </p>

          </div>

          <div className="home-footer-box">

            <h3>
              Quick Links
            </h3>

            <a href="#home">
              Home
            </a>

            <a href="#about">
              About
            </a>

            <a href="#services">
              Services
            </a>

            <a href="#why">
              Why Us
            </a>

          </div>

          <div className="home-footer-box">

            <h3>
              Contact
            </h3>

            <p>
              📧 info@bedrafarmhub.com
            </p>

            <p>
              📞 +91 9900738123
            </p>

            <p>
              📍 Bedra, Karnataka
            </p>

          </div>

        </div>

        <div className="home-footer-bottom">
          © 2026 Bedra Argo Connect. All rights reserved.
        </div>

      </footer>

    </div>
  );
}

export default Home;