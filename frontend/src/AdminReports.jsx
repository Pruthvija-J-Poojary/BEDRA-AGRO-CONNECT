import React, { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./AdminReports.css";

const API_BASE = "http://localhost:5000/api";

const defaultReports = {
  totalUsers: 0,
  totalFarmers: 0,
  totalProducts: 0,
  totalOrders: 0,
  approvedProducts: 0,
  pendingProducts: 0,
  rejectedProducts: 0,
  pendingOrders: 0,
  completedOrders: 0,
};

function AdminReports() {
  const navigate = useNavigate();

  const [reports, setReports] = useState(defaultReports);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // =========================================================
  // LOAD REPORTS
  // =========================================================
  const loadReports = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_BASE}/reports`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });

      let data = {};

      try {
        data = await response.json();
      } catch {
        throw new Error("Invalid response received from the server.");
      }

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to load reports from the server."
        );
      }

      const reportData = data.reports || data;

      setReports({
        totalUsers: Number(reportData.totalUsers) || 0,
        totalFarmers: Number(reportData.totalFarmers) || 0,
        totalProducts: Number(reportData.totalProducts) || 0,
        totalOrders: Number(reportData.totalOrders) || 0,

        approvedProducts: Number(reportData.approvedProducts) || 0,
        pendingProducts: Number(reportData.pendingProducts) || 0,
        rejectedProducts: Number(reportData.rejectedProducts) || 0,

        pendingOrders: Number(reportData.pendingOrders) || 0,
        completedOrders: Number(reportData.completedOrders) || 0,
      });
    } catch (err) {
      console.error("Reports Error:", err);

      setError(
        err.message || "Unable to connect to the backend server."
      );

      setReports(defaultReports);
    } finally {
      setLoading(false);
    }
  }, []);

  // =========================================================
  // LOAD WHEN PAGE OPENS
  // =========================================================
  useEffect(() => {
    loadReports();
  }, [loadReports]);

  // =========================================================
  // LOGOUT
  // =========================================================
  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("admin");
    localStorage.removeItem("admin_logged_in");
    localStorage.removeItem("token");

    navigate("/");
  };

  return (
    <div className="admin-reports-page">

      {/* =====================================================
          SIDEBAR
      ===================================================== */}
      <aside className="admin-reports-sidebar">

        {/* BRAND */}
        <div className="admin-reports-brand">
          

          <div className="reports-brand-text">
            <h2>BEDRA</h2>
            <p>Agro Connect</p>
            <span>Admin Dashboard</span>
          </div>
        </div>

        {/* NAVIGATION */}
        <nav className="admin-reports-nav">

          <button
            type="button"
            onClick={() => navigate("/admin-dashboard")}
          >
           
            Dashboard
          </button>

          <button
            type="button"
            onClick={() => navigate("/total-users")}
          >
            
            Users
          </button>

          <button
            type="button"
            onClick={() => navigate("/total-farmers")}
          >
           
            Farmers
          </button>

          <button
            type="button"
            onClick={() => navigate("/products")}
          >
            
            Products
          </button>

          <button
            type="button"
            onClick={() => navigate("/orders")}
          >
            
            Orders
          </button>

          <button
            type="button"
            className="active"
            onClick={() => navigate("/reports")}
          >
            
            Reports
          </button>

          {/* CUSTOMER MESSAGES */}
          <button
            type="button"
            className="customer-message-nav"
            onClick={() => navigate("/admin-chat")}
          >
           
            Customer Messages
          </button>

        </nav>

        {/* LOGOUT */}
        <button
          type="button"
          className="reports-logout"
          onClick={handleLogout}
        >
          
          Logout
        </button>

      </aside>

      {/* =====================================================
          MAIN CONTENT
      ===================================================== */}
      <main className="admin-reports-main">

        {/* HEADER */}
        <header className="admin-reports-header">

          <div className="reports-header-content">

            <p className="reports-eyebrow">
              ADMIN ANALYTICS
            </p>

            <h1>
              Reports
            </h1>

            <span>
              Platform statistics calculated from your MongoDB
              database.
            </span>

          </div>

          <button
            type="button"
            className="reports-refresh-btn"
            onClick={loadReports}
            disabled={loading}
          >
            {loading ? "⏳ Loading..." : "↻ Refresh Reports"}
          </button>

        </header>

        {/* =====================================================
            ERROR
        ===================================================== */}
        {error && (
          <div className="reports-error">

            <div className="reports-error-icon">
              ⚠️
            </div>

            <div className="reports-error-content">
              <strong>Unable to load reports</strong>
              <p>{error}</p>
            </div>

            <button
              type="button"
              onClick={loadReports}
            >
              Retry
            </button>

          </div>
        )}

        {/* =====================================================
            LOADING
        ===================================================== */}
        {loading ? (
          <div className="reports-loading">

            <div className="reports-spinner"></div>

            <p>
              Loading reports from MongoDB...
            </p>

          </div>
        ) : (
          <>
            {/* =================================================
                MAIN STATISTICS
            ================================================= */}
            <section className="report-grid">

              {/* USERS */}
              <div className="report-card">

                <div className="report-card-icon users">
                  👥
                </div>

                <div className="report-card-content">
                  <p>Total Users</p>

                  <h2>
                    {reports.totalUsers.toLocaleString()}
                  </h2>
                </div>

              </div>

              {/* FARMERS */}
              <div className="report-card">

                <div className="report-card-icon farmers">
                  👨‍🌾
                </div>

                <div className="report-card-content">
                  <p>Total Farmers</p>

                  <h2>
                    {reports.totalFarmers.toLocaleString()}
                  </h2>
                </div>

              </div>

              {/* PRODUCTS */}
              <div className="report-card">

                <div className="report-card-icon products">
                  🥬
                </div>

                <div className="report-card-content">
                  <p>Total Products</p>

                  <h2>
                    {reports.totalProducts.toLocaleString()}
                  </h2>
                </div>

              </div>

              {/* ORDERS */}
              <div className="report-card">

                <div className="report-card-icon orders">
                  🛒
                </div>

                <div className="report-card-content">
                  <p>Total Orders</p>

                  <h2>
                    {reports.totalOrders.toLocaleString()}
                  </h2>
                </div>

              </div>

            </section>

            {/* =================================================
                PRODUCT REPORT
            ================================================= */}
            <section className="report-section">

              <div className="report-section-header">

                <div>
                  <p>PRODUCT ANALYTICS</p>
                  <h2>Product Report</h2>
                </div>

                <span className="report-section-icon">
                  🥬
                </span>

              </div>

              <div className="report-row">

                <div className="report-row-label">
                  <span className="status-dot approved-dot"></span>

                  <span>
                    Approved Products
                  </span>
                </div>

                <strong className="approved">
                  {reports.approvedProducts.toLocaleString()}
                </strong>

              </div>

              <div className="report-row">

                <div className="report-row-label">
                  <span className="status-dot pending-dot"></span>

                  <span>
                    Pending Products
                  </span>
                </div>

                <strong className="pending">
                  {reports.pendingProducts.toLocaleString()}
                </strong>

              </div>

              <div className="report-row">

                <div className="report-row-label">
                  <span className="status-dot rejected-dot"></span>

                  <span>
                    Rejected Products
                  </span>
                </div>

                <strong className="rejected">
                  {reports.rejectedProducts.toLocaleString()}
                </strong>

              </div>

            </section>

            {/* =================================================
                ORDER REPORT
            ================================================= */}
            <section className="report-section">

              <div className="report-section-header">

                <div>
                  <p>ORDER ANALYTICS</p>
                  <h2>Order Report</h2>
                </div>

                <span className="report-section-icon">
                  🛒
                </span>

              </div>

              <div className="report-row">

                <div className="report-row-label">
                  <span className="status-dot pending-dot"></span>

                  <span>
                    Pending Orders
                  </span>
                </div>

                <strong className="pending">
                  {reports.pendingOrders.toLocaleString()}
                </strong>

              </div>

              <div className="report-row">

                <div className="report-row-label">
                  <span className="status-dot approved-dot"></span>

                  <span>
                    Completed Orders
                  </span>
                </div>

                <strong className="approved">
                  {reports.completedOrders.toLocaleString()}
                </strong>

              </div>

            </section>

          </>
        )}

      </main>

    </div>
  );
}

export default AdminReports;