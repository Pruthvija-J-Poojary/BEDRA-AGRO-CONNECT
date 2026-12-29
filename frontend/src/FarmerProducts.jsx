import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import { useNavigate } from "react-router-dom";

import "./FarmerProducts.css";

const API_BASE = "http://localhost:5000/api";

const DEFAULT_FARMER = {
  fullName: "Farmer",
  farmName: "My Farm",
  email: "",
};

const FarmerProducts = () => {
  const navigate = useNavigate();

  // ==========================================================
  // STATE
  // ==========================================================

  const [farmerData, setFarmerData] =
    useState(DEFAULT_FARMER);

  const [products, setProducts] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  // ==========================================================
  // LOAD FARMER DATA
  // ==========================================================

  const getFarmerData = useCallback(() => {
    try {
      const savedFarmer =
        localStorage.getItem("farmer");

      if (!savedFarmer) {
        setFarmerData(DEFAULT_FARMER);
        return null;
      }

      const farmer =
        JSON.parse(savedFarmer);

      const farmerInfo = {
        fullName:
          farmer.fullName ||
          farmer.name ||
          "Farmer",

        farmName:
          farmer.farmName ||
          farmer.farm ||
          "My Farm",

        email:
          farmer.email ||
          farmer.farmerEmail ||
          "",
      };

      setFarmerData(farmerInfo);

      return farmerInfo;
    } catch (err) {
      console.error(
        "FARMER DATA ERROR:",
        err
      );

      setFarmerData(DEFAULT_FARMER);

      setError(
        "Unable to load farmer information."
      );

      return null;
    }
  }, []);

  // ==========================================================
  // LOAD FARMER PRODUCTS
  // ==========================================================

  const loadProducts = useCallback(
    async (email) => {
      if (!email) {
        setProducts([]);
        setLoading(false);

        setError(
          "Farmer email was not found. Please login again."
        );

        return;
      }

      try {
        setLoading(true);
        setError("");

        const token =
          localStorage.getItem(
            "farmerToken"
          );

        const response = await fetch(
          `${API_BASE}/products/farmer/${encodeURIComponent(
            email.trim().toLowerCase()
          )}`,
          {
            method: "GET",

            headers: {
              "Content-Type":
                "application/json",

              ...(token
                ? {
                    Authorization:
                      `Bearer ${token}`,
                  }
                : {}),
            },
          }
        );

        let data = {};

        try {
          data = await response.json();
        } catch {
          data = {};
        }

        if (!response.ok) {
          throw new Error(
            data.message ||
              "Unable to load products."
          );
        }

        const productList =
          Array.isArray(data.products)
            ? data.products
            : Array.isArray(data)
            ? data
            : [];

        setProducts(productList);
      } catch (err) {
        console.error(
          "LOAD FARMER PRODUCTS ERROR:",
          err
        );

        setProducts([]);

        setError(
          err.message ||
            "Unable to connect to the backend."
        );
      } finally {
        setLoading(false);
      }
    },
    []
  );

  // ==========================================================
  // INITIAL LOAD
  // ==========================================================

  useEffect(() => {
    const farmer =
      getFarmerData();

    if (farmer?.email) {
      loadProducts(
        farmer.email
      );
    } else {
      setLoading(false);
    }
  }, [
    getFarmerData,
    loadProducts,
  ]);

  // ==========================================================
  // REFRESH ON WINDOW FOCUS
  // ==========================================================

  useEffect(() => {
    const handleFocus = () => {
      if (farmerData.email) {
        loadProducts(
          farmerData.email
        );
      }
    };

    window.addEventListener(
      "focus",
      handleFocus
    );

    return () => {
      window.removeEventListener(
        "focus",
        handleFocus
      );
    };
  }, [
    farmerData.email,
    loadProducts,
  ]);

  // ==========================================================
  // REFRESH AFTER ADDING PRODUCT
  // ==========================================================

  useEffect(() => {
    const handleProductsUpdated =
      () => {
        if (farmerData.email) {
          loadProducts(
            farmerData.email
          );
        }
      };

    window.addEventListener(
      "productsUpdated",
      handleProductsUpdated
    );

    return () => {
      window.removeEventListener(
        "productsUpdated",
        handleProductsUpdated
      );
    };
  }, [
    farmerData.email,
    loadProducts,
  ]);

  // ==========================================================
  // COUNTS
  // ==========================================================

  const totalProducts =
    products.length;

  const approvedProducts =
    useMemo(() => {
      return products.filter(
        (product) =>
          String(
            product.approvalStatus ||
              "pending"
          ).toLowerCase() ===
          "approved"
      ).length;
    }, [products]);

  const pendingProducts =
    useMemo(() => {
      return products.filter(
        (product) =>
          String(
            product.approvalStatus ||
              "pending"
          ).toLowerCase() ===
          "pending"
      ).length;
    }, [products]);

  const rejectedProducts =
    useMemo(() => {
      return products.filter(
        (product) =>
          String(
            product.approvalStatus ||
              "pending"
          ).toLowerCase() ===
          "rejected"
      ).length;
    }, [products]);

  const lowStockProducts =
    useMemo(() => {
      return products.filter(
        (product) => {
          const stock = Number(
            product.stock ?? 0
          );

          return (
            stock > 0 &&
            stock <= 10
          );
        }
      ).length;
    }, [products]);

  // ==========================================================
  // APPROVAL STATUS
  // ==========================================================

  const getApprovalStatus = (
    status
  ) => {
    const normalized =
      String(
        status || "pending"
      ).toLowerCase();

    if (
      normalized === "approved"
    ) {
      return "Approved";
    }

    if (
      normalized === "rejected"
    ) {
      return "Rejected";
    }

    return "Pending";
  };

  // ==========================================================
  // APPROVAL CLASS
  // ==========================================================

  const getApprovalClass = (
    status
  ) => {
    const normalized =
      String(
        status || "pending"
      ).toLowerCase();

    if (
      normalized === "approved"
    ) {
      return "approved";
    }

    if (
      normalized === "rejected"
    ) {
      return "rejected";
    }

    return "pending";
  };

  // ==========================================================
  // STOCK STATUS
  // ==========================================================

  const getStockStatus = (
    stock
  ) => {
    const numericStock =
      Number(stock ?? 0);

    if (
      numericStock <= 0
    ) {
      return {
        text: "Out of Stock",
        className:
          "out-of-stock",
      };
    }

    if (
      numericStock <= 10
    ) {
      return {
        text: "Low Stock",
        className: "low",
      };
    }

    return {
      text: "In Stock",
      className:
        "available",
    };
  };

  // ==========================================================
  // PRICE FORMAT
  // ==========================================================

  const formatPrice = (
    price
  ) => {
    const numericPrice =
      Number(price ?? 0);

    return numericPrice.toLocaleString(
      "en-IN",
      {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }
    );
  };

  // ==========================================================
  // LOGOUT
  // ==========================================================

  const handleLogout = () => {
    localStorage.removeItem(
      "farmerToken"
    );

    localStorage.removeItem(
      "farmer"
    );

    localStorage.removeItem(
      "farmer_logged_in"
    );

    localStorage.removeItem(
      "token"
    );

    navigate(
      "/farmer-login",
      {
        replace: true,
      }
    );
  };

  // ==========================================================
  // HELP & SUPPORT
  // ==========================================================

  const handleHelp = () => {
    window.alert(
      "For support, please contact:\n\n" +
        "Email: info@bedrafarmhub.com\n" +
        "Phone: +91 9876543210"
    );
  };

  // ==========================================================
  // RENDER
  // ==========================================================

  return (
    <div className="products-page">

      {/* ====================================================
          SIDEBAR
      ==================================================== */}

      <aside className="products-sidebar">

        {/* LOGO */}

        <div className="products-logo">

          <div className="products-logo-text">

            <h2>
              Bedra Agro
            </h2>

            <span>
              CONNECT
            </span>

          </div>

        </div>

        {/* FARMER PROFILE */}

        <div className="products-profile">

          <div className="products-profile-info">

            <strong>
              {farmerData.fullName}
            </strong>

            <span>
              {farmerData.farmName}
            </span>

          </div>

        </div>

        {/* NAVIGATION */}

        <nav className="products-navigation">

          <p className="products-navigation-title">
            MAIN MENU
          </p>

          <button
            type="button"
            className="product-nav-item"
            onClick={() =>
              navigate(
                "/farmer-dashboard"
              )
            }
          >
            <span>
              Dashboard
            </span>
          </button>

          <button
            type="button"
            className="product-nav-item active"
            onClick={() =>
              navigate(
                "/farmer-products"
              )
            }
          >
            <span>
              Products
            </span>
          </button>

          <button
            type="button"
            className="product-nav-item"
            onClick={() =>
              navigate(
                "/farmer-orders"
              )
            }
          >
            <span>
              Orders
            </span>
          </button>

          <button
            type="button"
            className="product-nav-item"
            onClick={() =>
              navigate(
                "/farmer-revenue"
              )
            }
          >
            <span>
              Revenue
            </span>
          </button>

          <button
            type="button"
            className="product-nav-item"
            onClick={() =>
              navigate(
                "/farmer-profile"
              )
            }
          >
            <span>
              Profile
            </span>
          </button>

        </nav>

        {/* SIDEBAR BOTTOM */}

        <div className="products-sidebar-bottom">

          <button
            type="button"
            className="product-help"
            onClick={handleHelp}
          >
            <span>
              Help &amp; Support
            </span>
          </button>

          <button
            type="button"
            className="product-logout"
            onClick={handleLogout}
          >
            <span>
              Logout
            </span>
          </button>

        </div>

      </aside>

      {/* ====================================================
          MAIN CONTENT
      ==================================================== */}

      <main className="products-main">

        {/* HEADER */}

        <header className="products-header">

          <div className="products-header-content">

            <p>
              FARM MANAGEMENT
            </p>

            <h1>
              My Products
            </h1>

            <span>
              Manage your farm products
              and monitor their approval
              status.
            </span>

          </div>

          <button
            type="button"
            className="add-product-button"
            onClick={() =>
              navigate(
                "/farmer-add-product"
              )
            }
          >
            <span className="add-product-icon">
              +
            </span>

            <span>
              Add Product
            </span>
          </button>

        </header>

        {/* ERROR */}

        {error && (
          <div className="products-error">

            <div className="products-error-content">

              <strong>
                Something went wrong
              </strong>

              <p>
                {error}
              </p>

            </div>

            <button
              type="button"
              onClick={() =>
                loadProducts(
                  farmerData.email
                )
              }
              disabled={loading}
            >
              Retry
            </button>

          </div>
        )}

        {/* SUMMARY */}

        <section className="products-summary">

          <div className="product-summary-card">

            <div className="summary-content">

              <p>
                Total Products
              </p>

              <h2>
                {totalProducts}
              </h2>

            </div>

          </div>

          <div className="product-summary-card">

            <div className="summary-content">

              <p>
                Approved
              </p>

              <h2>
                {approvedProducts}
              </h2>

            </div>

          </div>

          <div className="product-summary-card">

            <div className="summary-content">

              <p>
                Pending Approval
              </p>

              <h2>
                {pendingProducts}
              </h2>

            </div>

          </div>

          <div className="product-summary-card">

            <div className="summary-content">

              <p>
                Rejected
              </p>

              <h2>
                {rejectedProducts}
              </h2>

            </div>

          </div>

        </section>

        {/* LOW STOCK NOTICE */}

        {lowStockProducts > 0 &&
          !loading && (
            <div className="low-stock-notice">

              <p>
                You have{" "}
                <strong>
                  {lowStockProducts}
                </strong>{" "}
                product
                {lowStockProducts !==
                1
                  ? "s"
                  : ""}{" "}
                with low stock.
              </p>

            </div>
          )}

        {/* PRODUCTS CONTAINER */}

        <section className="products-container">

          {/* SECTION HEADER */}

          <div className="products-section-header">

            <div>

              <h2>
                Product List
              </h2>

              <p>
                All products submitted
                by your farm
              </p>

            </div>

            <button
              type="button"
              className="refresh-products-button"
              onClick={() =>
                loadProducts(
                  farmerData.email
                )
              }
              disabled={
                loading ||
                !farmerData.email
              }
            >
              {loading
                ? "Loading..."
                : "Refresh"}
            </button>

          </div>

          {/* LOADING */}

          {loading ? (

            <div className="products-loading">

              <div className="loading-spinner"></div>

              <h3>
                Loading Products...
              </h3>

              <p>
                Loading your products
                from MongoDB.
              </p>

            </div>

          ) : products.length === 0 ? (

            /* EMPTY */

            <div className="no-products">

              <div className="no-products-content">

                <h3>
                  No Products Found
                </h3>

                <p>
                  You have not submitted
                  any products yet.
                </p>

                <button
                  type="button"
                  onClick={() =>
                    navigate(
                      "/farmer-add-product"
                    )
                  }
                >
                  Add Your First Product
                </button>

              </div>

            </div>

          ) : (

            /* TABLE */

            <div className="product-table-wrapper">

              <table className="product-table">

                <thead>

                  <tr>

                    <th>
                      Product
                    </th>

                    <th>
                      Category
                    </th>

                    <th>
                      Price
                    </th>

                    <th>
                      Stock
                    </th>

                    <th>
                      Approval
                    </th>

                    <th>
                      Stock Status
                    </th>

                  </tr>

                </thead>

                <tbody>

                  {products.map(
                    (
                      product,
                      index
                    ) => {

                      const stockStatus =
                        getStockStatus(
                          product.stock
                        );

                      const approvalStatus =
                        getApprovalStatus(
                          product.approvalStatus
                        );

                      const approvalClass =
                        getApprovalClass(
                          product.approvalStatus
                        );

                      const productKey =
                        product._id ||
                        product.id ||
                        `${product.name}-${index}`;

                      return (
                        <tr
                          key={
                            productKey
                          }
                        >

                          {/* PRODUCT */}

                          <td>

                            <div className="product-name-cell">

                              <div className="product-visual">
                                {product.icon ||
                                  "Product"}
                              </div>

                              <div className="product-name-details">

                                <strong>
                                  {product.name ||
                                    "Unnamed Product"}
                                </strong>

                                <small>
                                  {product.farmerName ||
                                    farmerData.fullName}
                                </small>

                              </div>

                            </div>

                          </td>

                          {/* CATEGORY */}

                          <td>
                            {product.category ||
                              "Other"}
                          </td>

                          {/* PRICE */}

                          <td>

                            <strong>
                              ₹
                              {formatPrice(
                                product.price
                              )}
                            </strong>

                            <span className="price-unit">
                              {" / "}
                              {product.unit ||
                                "kg"}
                            </span>

                          </td>

                          {/* STOCK */}

                          <td>

                            <strong>
                              {product.stock ??
                                0}
                            </strong>

                            <span className="price-unit">
                              {" "}
                              {product.unit ||
                                "kg"}
                            </span>

                          </td>

                          {/* APPROVAL */}

                          <td>

                            <span
                              className={`product-status ${approvalClass}`}
                            >
                              {
                                approvalStatus
                              }
                            </span>

                            {approvalClass ===
                              "pending" && (
                              <small className="approval-message">
                                Waiting for admin
                                approval
                              </small>
                            )}

                            {approvalClass ===
                              "approved" && (
                              <small className="approval-message approved-message">
                                Approved by admin
                              </small>
                            )}

                            {approvalClass ===
                              "rejected" &&
                              product.rejectionReason && (
                                <small className="rejection-reason">
                                  {
                                    product.rejectionReason
                                  }
                                </small>
                              )}

                          </td>

                          {/* STOCK STATUS */}

                          <td>

                            <span
                              className={`product-status ${stockStatus.className}`}
                            >
                              {
                                stockStatus.text
                              }
                            </span>

                          </td>

                        </tr>
                      );
                    }
                  )}

                </tbody>

              </table>

            </div>

          )}

        </section>

      </main>

    </div>
  );
};

export default FarmerProducts;