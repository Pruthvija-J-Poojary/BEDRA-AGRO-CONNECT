import React, {
  useCallback,
  useEffect,
  useState,
} from "react";

import { useNavigate } from "react-router-dom";

import "./Admindashboard.css";

const API_BASE = "http://localhost:5000/api";

/*
============================================================
DEFAULT DASHBOARD DATA
============================================================
*/

const DEFAULT_STATS = {
  totalUsers: 0,
  totalFarmers: 0,
  totalProducts: 0,
  totalOrders: 0,
  pendingOrders: 0,
  approvedProducts: 0,
  pendingProducts: 0,
  rejectedProducts: 0,
};

const Admindashboard = () => {
  const navigate = useNavigate();

  /*
  ==========================================================
  STATE
  ==========================================================
  */

  const [stats, setStats] =
    useState(DEFAULT_STATS);

  const [recentOrders, setRecentOrders] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  /*
  ==========================================================
  GET ADMIN TOKEN
  ==========================================================
  */

  const getAdminToken = () => {
    return (
      localStorage.getItem("adminToken") ||
      localStorage.getItem("token") ||
      ""
    );
  };

  /*
  ==========================================================
  LOAD DASHBOARD DATA
  ==========================================================
  */

  const loadDashboard = useCallback(
    async () => {
      try {
        setLoading(true);
        setError("");

        const token = getAdminToken();

        const response = await fetch(
          `${API_BASE}/dashboard`,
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
              "Unable to load dashboard data."
          );
        }

        /*
        ------------------------------------------------------
        BACKEND RESPONSE

        {
          stats: {
            totalUsers: ...,
            totalFarmers: ...,
            totalProducts: ...,
            totalOrders: ...,
            pendingOrders: ...,
            approvedProducts: ...,
            pendingProducts: ...,
            rejectedProducts: ...
          },

          recentOrders: [...]
        }
        ------------------------------------------------------
        */

        const backendStats =
          data.stats || {};

        setStats({
          totalUsers:
            Number(
              backendStats.totalUsers
            ) || 0,

          totalFarmers:
            Number(
              backendStats.totalFarmers
            ) || 0,

          totalProducts:
            Number(
              backendStats.totalProducts
            ) || 0,

          totalOrders:
            Number(
              backendStats.totalOrders
            ) || 0,

          pendingOrders:
            Number(
              backendStats.pendingOrders
            ) || 0,

          approvedProducts:
            Number(
              backendStats.approvedProducts
            ) || 0,

          pendingProducts:
            Number(
              backendStats.pendingProducts
            ) || 0,

          rejectedProducts:
            Number(
              backendStats.rejectedProducts
            ) || 0,
        });

        /*
        ------------------------------------------------------
        LOAD RECENT ORDERS
        ------------------------------------------------------
        */

        if (
          Array.isArray(
            data.recentOrders
          )
        ) {
          setRecentOrders(
            data.recentOrders
          );
        } else {
          setRecentOrders([]);
        }
      } catch (err) {
        console.error(
          "Admin dashboard error:",
          err
        );

        setError(
          err.message ||
            "Unable to connect to the backend."
        );

        setStats(
          DEFAULT_STATS
        );

        setRecentOrders([]);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  /*
  ==========================================================
  LOAD DASHBOARD WHEN PAGE OPENS
  ==========================================================
  */

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  /*
  ==========================================================
  LOGOUT
  ==========================================================
  */

  const handleLogout = () => {
    localStorage.removeItem(
      "adminToken"
    );

    localStorage.removeItem(
      "admin"
    );

    localStorage.removeItem(
      "token"
    );

    navigate("/", {
      replace: true,
    });
  };

  /*
  ==========================================================
  FORMAT DATE
  ==========================================================
  */

  const formatDate = (date) => {
    if (!date) {
      return "Recently";
    }

    const parsedDate =
      new Date(date);

    if (
      Number.isNaN(
        parsedDate.getTime()
      )
    ) {
      return "Recently";
    }

    return parsedDate.toLocaleDateString(
      "en-IN",
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }
    );
  };

  /*
  ==========================================================
  FORMAT ORDER STATUS
  ==========================================================
  */

  const getOrderStatusClass = (
    status
  ) => {
    const normalizedStatus =
      String(
        status || "pending"
      )
        .toLowerCase()
        .trim();

    return normalizedStatus
      .replace(/\s+/g, "-");
  };

  /*
  ==========================================================
  GET ORDER ID
  ==========================================================
  */

  const getOrderId = (order) => {
    return (
      order?.orderId ||
      order?._id ||
      "Order"
    );
  };

  /*
  ==========================================================
  GET CUSTOMER NAME
  ==========================================================
  */

  const getCustomerName = (
    order
  ) => {
    return (
      order?.customerName ||
      order?.userName ||
      order?.customer?.name ||
      order?.user?.name ||
      order?.name ||
      "Customer"
    );
  };

  /*
  ==========================================================
  RENDER
  ==========================================================
  */

  return (
    <div className="admin-page">

      {/* ==================================================
          SIDEBAR
          ================================================== */}

      <aside className="admin-sidebar">

        {/* LOGO */}

        <div className="admin-logo">

          

          <h1>
            BEDRA
          </h1>

          <p>
            Agro Connect
          </p>

          <span>
            Admin Dashboard
          </span>

        </div>

        {/* ==================================================
            NAVIGATION
            ================================================== */}

        <nav className="admin-menu">

          {/* DASHBOARD */}

          <button
            type="button"
            className="menu-item active"
            onClick={() =>
              navigate(
                "/admin-dashboard"
              )
            }
          >
            

            <span>
              Dashboard
            </span>
          </button>

          {/* USERS */}

          <button
            type="button"
            className="menu-item"
            onClick={() =>
              navigate(
                "/total-users"
              )
            }
          >
            

            <span>
              Users
            </span>
          </button>

          {/* FARMERS */}

          <button
            type="button"
            className="menu-item"
            onClick={() =>
              navigate(
                "/total-farmers"
              )
            }
          >
            

            <span>
              Farmers
            </span>
          </button>

          

          {/* PRODUCTS */}

          <button
            type="button"
            className="menu-item"
            onClick={() =>
              navigate(
                "/products"
              )
            }
          >
            

            <span>
              Products
            </span>
          </button>

          {/* ORDERS */}

          <button
            type="button"
            className="menu-item"
            onClick={() =>
              navigate(
                "/orders"
              )
            }
          >
            

            <span>
              Orders
            </span>
          </button>

          {/* REPORTS */}

          <button
            type="button"
            className="menu-item"
            onClick={() =>
              navigate(
                "/reports"
              )
            }
          >
            

            <span>
              Reports
            </span>
          </button>

          {/* CUSTOMER MESSAGES */}

          <button
            type="button"
            className="menu-item"
            onClick={() =>
              navigate(
                "/admin-chat"
              )
            }
          >
            

            <span>
              Customer Messages
            </span>
          </button>

        </nav>

        {/* ==================================================
            SIDEBAR BOTTOM
            ================================================== */}

        <div className="sidebar-bottom">

          <button
            type="button"
            className="menu-item logout"
            onClick={handleLogout}
          >
            

            <span>
              Logout
            </span>
          </button>

        </div>

      </aside>

      {/* ==================================================
          MAIN CONTENT
          ================================================== */}

      <main className="admin-main">

        {/* ==================================================
            TOP BAR
            ================================================== */}

        <header className="admin-topbar">

          <div className="welcome-text">

            <p className="welcome-small">
              ADMIN PORTAL
            </p>

            <h2>
              Welcome Back, Admin 👋
            </h2>

            <p>
              Manage Bedra Agro Connect
              from your dashboard.
            </p>

          </div>

          {/* ADMIN PROFILE */}

          <div className="admin-profile">

            <div className="admin-avatar">
              AD
            </div>

            <div>

              <strong>
                Admin
              </strong>

              <small>
                Administrator
              </small>

            </div>

          </div>

        </header>

        {/* ==================================================
            DASHBOARD CONTENT
            ================================================== */}

        <section className="dashboard-container">

          {/* SECTION HEADER */}

          <div className="section-title">

            <div>

              <h2>
                Dashboard Overview
              </h2>

              <p>
                Live information from
                your MongoDB database.
              </p>

            </div>

            <button
              type="button"
              className="refresh-button"
              onClick={loadDashboard}
              disabled={loading}
            >
              {loading
                ? "Loading..."
                : "↻ Refresh"}
            </button>

          </div>

          {/* ==================================================
              ERROR
              ================================================== */}

          {error && (
            <div
              className="admin-error"
              role="alert"
            >
              <span>
                ⚠️
              </span>

              <span>
                {error}
              </span>

              <button
                type="button"
                onClick={loadDashboard}
              >
                Retry
              </button>

            </div>
          )}

          {/* ==================================================
              STAT CARDS
              ================================================== */}

          <div className="stats-grid">

            {/* USERS */}

            <button
              type="button"
              className="stat-card users-card"
              onClick={() =>
                navigate(
                  "/total-users"
                )
              }
            >

              <div className="stat-content">

                <p>
                  Total Users
                </p>

                <h1>
                  {stats.totalUsers}
                </h1>

                <span>
                  Registered customers
                </span>

              </div>

              

            </button>

            {/* FARMERS */}

            <button
              type="button"
              className="stat-card farmers-card"
              onClick={() =>
                navigate(
                  "/total-farmers"
                )
              }
            >

              <div className="stat-content">

                <p>
                  Total Farmers
                </p>

                <h1>
                  {stats.totalFarmers}
                </h1>

                <span>
                  Registered farmers
                </span>

              </div>

              

            </button>

            {/* PRODUCTS */}

            <button
              type="button"
              className="stat-card products-card"
              onClick={() =>
                navigate(
                  "/products"
                )
              }
            >

              <div className="stat-content">

                <p>
                  Total Products
                </p>

                <h1>
                  {stats.totalProducts}
                </h1>

                <span>
                  Products submitted
                </span>

              </div>

              

            </button>

            {/* ORDERS */}

            <button
              type="button"
              className="stat-card orders-card"
              onClick={() =>
                navigate(
                  "/orders"
                )
              }
            >

              <div className="stat-content">

                <p>
                  Total Orders
                </p>

                <h1>
                  {stats.totalOrders}
                </h1>

                <span>
                  Customer orders
                </span>

              </div>

              

            </button>

          </div>

          {/* ==================================================
              LOWER DASHBOARD
              ================================================== */}

          <div className="dashboard-grid">

            {/* ==================================================
                RECENT ORDERS
                ================================================== */}

            <div className="dashboard-box">

              <div className="box-header">

                <div>

                  <h3>
                    Recent Orders
                  </h3>

                  <p>
                    Latest orders from
                    MongoDB
                  </p>

                </div>

                <button
                  type="button"
                  onClick={() =>
                    navigate(
                      "/orders"
                    )
                  }
                >
                  View All
                </button>

              </div>

              {/* ORDER LIST */}

              <div className="order-list">

                {loading ? (

                  <div className="empty-message">
                    Loading orders...
                  </div>

                ) : recentOrders.length ===
                  0 ? (

                  <div className="empty-message">
                    No orders found.
                  </div>

                ) : (

                  recentOrders.map(
                    (
                      order,
                      index
                    ) => {

                      const orderId =
                        getOrderId(
                          order
                        );

                      const customer =
                        getCustomerName(
                          order
                        );

                      const status =
                        order?.status ||
                        "Pending";

                      const statusClass =
                        getOrderStatusClass(
                          status
                        );

                      const orderKey =
                        order?._id ||
                        order?.orderId ||
                        `order-${index}`;

                      return (
                        <div
                          className="order-row"
                          key={
                            orderKey
                          }
                        >

                          {/* ORDER ICON */}

                          <div className="order-icon">
                            🛒
                          </div>

                          {/* ORDER INFORMATION */}

                          <div className="order-info">

                            <strong>
                              #
                              {String(
                                orderId
                              ).slice(
                                -8
                              )}
                            </strong>

                            <span>
                              {customer}
                            </span>

                            <small>
                              {formatDate(
                                order?.createdAt ||
                                  order?.date
                              )}
                            </small>

                          </div>

                          {/* ORDER STATUS */}

                          <span
                            className={`order-status ${statusClass}`}
                          >
                            {String(
                              status
                            )}
                          </span>

                        </div>
                      );
                    }
                  )

                )}

              </div>

            </div>

            {/* ==================================================
                QUICK ACTIONS
                ================================================== */}

            <div className="dashboard-box">

              <div className="box-header">

                <div>

                  <h3>
                    Quick Actions
                  </h3>

                  <p>
                    Manage your platform
                  </p>

                </div>

              </div>

              <div className="quick-actions">

                {/* USERS */}

                <button
                  type="button"
                  onClick={() =>
                    navigate(
                      "/total-users"
                    )
                  }
                >

                  <span>
                    👥
                  </span>

                  <div>

                    <strong>
                      Manage Users
                    </strong>

                    <small>
                      {
                        stats.totalUsers
                      }{" "}
                      users
                    </small>

                  </div>

                  <b>
                    →
                  </b>

                </button>

                {/* FARMERS */}

                <button
                  type="button"
                  onClick={() =>
                    navigate(
                      "/total-farmers"
                    )
                  }
                >

                  <span>
                    👨‍🌾
                  </span>

                  <div>

                    <strong>
                      Manage Farmers
                    </strong>

                    <small>
                      {
                        stats.totalFarmers
                      }{" "}
                      farmers
                    </small>

                  </div>

                  <b>
                    →
                  </b>

                </button>

                {/* PRODUCTS */}

                <button
                  type="button"
                  onClick={() =>
                    navigate(
                      "/products"
                    )
                  }
                >

                  <span>
                    🥬
                  </span>

                  <div>

                    <strong>
                      Manage Products
                    </strong>

                    <small>
                      {
                        stats.totalProducts
                      }{" "}
                      products
                    </small>

                  </div>

                  <b>
                    →
                  </b>

                </button>

                {/* ORDERS */}

                <button
                  type="button"
                  onClick={() =>
                    navigate(
                      "/orders"
                    )
                  }
                >

                  <span>
                    🛒
                  </span>

                  <div>

                    <strong>
                      Manage Orders
                    </strong>

                    <small>
                      {
                        stats.pendingOrders
                      }{" "}
                      pending
                    </small>

                  </div>

                  <b>
                    →
                  </b>

                </button>

                {/* CUSTOMER MESSAGES */}

                <button
                  type="button"
                  onClick={() =>
                    navigate(
                      "/admin-chat"
                    )
                  }
                >

                  <span>
                    💬
                  </span>

                  <div>

                    <strong>
                      Customer Messages
                    </strong>

                    <small>
                      Chat with customers
                    </small>

                  </div>

                  <b>
                    →
                  </b>

                </button>

              </div>

            </div>

          </div>

          {/* ==================================================
              PRODUCT APPROVAL SUMMARY
              ================================================== */}

          <div className="dashboard-box admin-approval-summary">

            <div className="box-header">

              <div>

                <h3>
                  Product Approval
                </h3>

                <p>
                  Current product approval
                  status from MongoDB
                </p>

              </div>

              <button
                type="button"
                onClick={() =>
                  navigate(
                    "/products"
                  )
                }
              >
                Manage Products
              </button>

            </div>

            <div className="approval-stats">

              <div>
                <span>
                  ✅
                </span>

                <div>
                  <strong>
                    {
                      stats.approvedProducts
                    }
                  </strong>

                  <small>
                    Approved
                  </small>
                </div>
              </div>

              <div>
                <span>
                  ⏳
                </span>

                <div>
                  <strong>
                    {
                      stats.pendingProducts
                    }
                  </strong>

                  <small>
                    Pending
                  </small>
                </div>
              </div>

              <div>
                <span>
                  ❌
                </span>

                <div>
                  <strong>
                    {
                      stats.rejectedProducts
                    }
                  </strong>

                  <small>
                    Rejected
                  </small>
                </div>
              </div>

            </div>

          </div>

        </section>

      </main>

    </div>
  );
};

export default Admindashboard;