import React, {
  useCallback,
  useEffect,
  useState,
} from "react";

import { useNavigate } from "react-router-dom";

import "./AdminFarmers.css";

const API_BASE = "http://localhost:5000/api";

function AdminFarmers() {
  const navigate = useNavigate();

  // ============================================================
  // STATE
  // ============================================================

  const [farmers, setFarmers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ============================================================
  // LOAD FARMERS
  // ============================================================

  const loadFarmers = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_BASE}/farmers`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message ||
            "Unable to load farmers."
        );
      }

      setFarmers(
        Array.isArray(data.farmers)
          ? data.farmers
          : []
      );
    } catch (err) {
      console.error(
        "Error loading farmers:",
        err
      );

      setError(
        err.message ||
          "Unable to load farmers."
      );

      setFarmers([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // ============================================================
  // INITIAL LOAD
  // ============================================================

  useEffect(() => {
    loadFarmers();
  }, [loadFarmers]);

  // ============================================================
  // LOGOUT
  // ============================================================

  const logout = () => {
    localStorage.removeItem("farmer");
    localStorage.removeItem("farmerToken");
    localStorage.removeItem(
      "farmer_logged_in"
    );

    localStorage.removeItem("user");
    localStorage.removeItem("userToken");
    localStorage.removeItem(
      "user_logged_in"
    );

    localStorage.removeItem("admin");
    localStorage.removeItem("adminToken");
    localStorage.removeItem(
      "admin_logged_in"
    );

    localStorage.removeItem("token");

    navigate("/", {
      replace: true,
    });
  };

  // ============================================================
  // GET FARMER NAME
  // ============================================================

  const getFarmerName = (farmer) => {
    return (
      farmer?.fullName ||
      farmer?.name ||
      "Farmer"
    );
  };

  // ============================================================
  // GET FARM NAME
  // ============================================================

  const getFarmName = (farmer) => {
    return (
      farmer?.farmName ||
      farmer?.farm ||
      "-"
    );
  };

  // ============================================================
  // GET FULL ADDRESS
  // ============================================================

  const getAddress = (farmer) => {
    if (!farmer) {
      return "-";
    }

    const addressParts = [
      farmer.address,
      farmer.village,
      farmer.district,
      farmer.state,
      farmer.pincode,
    ].filter(
      (value) =>
        value &&
        String(value).trim() !== ""
    );

    if (addressParts.length > 0) {
      return addressParts.join(", ");
    }

    return (
      farmer.location ||
      farmer.farmLocation ||
      farmer.fullAddress ||
      "-"
    );
  };

  // ============================================================
  // CHECK PROFILE COMPLETION
  // ============================================================

  const isProfileComplete = (farmer) => {
    if (!farmer) {
      return false;
    }

    const requiredFields = [
      farmer.fullName ||
        farmer.name,

      farmer.farmName ||
        farmer.farm,

      farmer.email,

      farmer.phone,

      farmer.address,

      farmer.village,

      farmer.district,

      farmer.state,

      farmer.pincode,
    ];

    return requiredFields.every(
      (field) =>
        field &&
        String(field).trim() !== ""
    );
  };

  // ============================================================
  // FORMAT DATE
  // ============================================================

  const formatDate = (dateValue) => {
    if (!dateValue) {
      return "-";
    }

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
      return "-";
    }

    return date.toLocaleDateString(
      "en-IN",
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }
    );
  };

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <div className="admin-farmers-page">

      {/* ======================================================
          SIDEBAR
      ====================================================== */}

      <aside className="admin-farmers-sidebar">

        {/* LOGO */}

        <div className="admin-farmers-logo">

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

        {/* NAVIGATION */}

        <nav className="admin-farmers-menu">

          {/* DASHBOARD */}

          <button
            type="button"
            className="farmers-menu-item"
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
            className="farmers-menu-item"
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
            className="farmers-menu-item active"
          >
            <span>
              Farmers
            </span>
          </button>

          {/* PRODUCTS */}

          <button
            type="button"
            className="farmers-menu-item"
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
            className="farmers-menu-item"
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
            className="farmers-menu-item"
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
            className="farmers-menu-item"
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

        {/* SIDEBAR BOTTOM */}

        <div className="farmers-sidebar-bottom">

          <button
            type="button"
            className="farmers-menu-item logout"
            onClick={logout}
          >
            <span>
              Logout
            </span>
          </button>

        </div>

      </aside>

      {/* ======================================================
          MAIN CONTENT
      ====================================================== */}

      <main className="admin-farmers-main">

        {/* TOP BAR */}

        <header className="admin-farmers-topbar">

          <div className="farmers-welcome-text">

            <p className="farmers-welcome-small">
              ADMIN MANAGEMENT
            </p>

            <h2>
              Farmers
            </h2>

            <p>
              View and manage registered
              farmers on Bedra Agro Connect.
            </p>

          </div>

          {/* ADMIN PROFILE */}

          <div className="farmers-admin-profile">

            <div className="farmers-admin-avatar">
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

        {/* PAGE HEADER */}

        <section className="farmers-page-header">

          <div>

            <h1>
              Farmer Management
            </h1>

            <p>
              View registered farmers and
              their complete profile details.
            </p>

          </div>

          <button
            type="button"
            className="farmers-refresh-button"
            onClick={loadFarmers}
            disabled={loading}
          >
            {loading
              ? "Loading..."
              : "Refresh"}
          </button>

        </section>

        {/* ERROR */}

        {error && (
          <div
            className="farmers-error"
            role="alert"
          >

            <div>

              <strong>
                Unable to load farmers
              </strong>

              <p>
                {error}
              </p>

            </div>

            <button
              type="button"
              onClick={loadFarmers}
              disabled={loading}
            >
              Try Again
            </button>

          </div>
        )}

        {/* FARMERS CARD */}

        <section className="farmers-card">

          {/* CARD HEADER */}

          <div className="farmers-title">

            <div>

              <p>
                FARMER MANAGEMENT
              </p>

              <h2>
                Farmer Profile Details
              </h2>

            </div>

            <span>
              {farmers.length}{" "}
              {farmers.length === 1
                ? "farmer"
                : "farmers"}
            </span>

          </div>

          {/* LOADING */}

          {loading ? (

            <div className="farmers-loading">

              <div className="farmers-spinner"></div>

              <p>
                Loading farmer profiles...
              </p>

            </div>

          ) : farmers.length === 0 ? (

            /* EMPTY */

            <div className="farmers-empty">

              <div className="farmers-empty-icon">
                F
              </div>

              <h3>
                No Farmers Found
              </h3>

              <p>
                No registered farmers were
                found in MongoDB.
              </p>

              <button
                type="button"
                onClick={loadFarmers}
              >
                Refresh
              </button>

            </div>

          ) : (

            /* ==================================================
               FARMERS TABLE
               ================================================== */

            <div className="farmers-table-wrap">

              <table>

                <thead>

                  <tr>

                    {/* 1 */}

                    <th>
                      #
                    </th>

                    {/* 2 */}

                    <th>
                      Farmer
                    </th>

                    {/* 3 */}

                    <th>
                      Farm
                    </th>

                    {/* 4 */}

                    <th>
                      Email
                    </th>

                    {/* 5 */}

                    <th>
                      Phone
                    </th>

                    {/* 6 */}

                    <th>
                      Address
                    </th>

                    {/* 7 */}

                    <th>
                      Profile
                    </th>

                    {/* 8 */}

                    <th>
                      Registered
                    </th>

                  </tr>

                </thead>

                <tbody>

                  {farmers.map(
                    (farmer, index) => {

                      const profileComplete =
                        isProfileComplete(
                          farmer
                        );

                      return (
                        <tr
                          key={
                            farmer._id ||
                            farmer.id ||
                            farmer.email ||
                            index
                          }
                        >

                          {/* NUMBER */}

                          <td>

                            <span className="farmer-number">
                              {index + 1}
                            </span>

                          </td>

                          {/* FARMER */}

                          <td>

                            <div className="farmer-info">

                              <div className="farmer-avatar">

                                {getFarmerName(
                                  farmer
                                )
                                  .charAt(0)
                                  .toUpperCase()}

                              </div>

                              <div>

                                <strong>
                                  {getFarmerName(
                                    farmer
                                  )}
                                </strong>

                                <span>
                                  Farmer
                                </span>

                              </div>

                            </div>

                          </td>

                          {/* FARM */}

                          <td>

                            <div className="farm-info">

                              <span>
                                {getFarmName(
                                  farmer
                                )}
                              </span>

                            </div>

                          </td>

                          {/* EMAIL */}

                          <td>

                            {farmer.email ? (

                              <a
                                href={`mailto:${farmer.email}`}
                                className="farmer-email"
                              >
                                {farmer.email}
                              </a>

                            ) : (

                              <span className="not-available">
                                -
                              </span>

                            )}

                          </td>

                          {/* PHONE */}

                          <td>

                            {farmer.phone ? (

                              <a
                                href={`tel:${farmer.phone}`}
                                className="farmer-phone"
                              >
                                {farmer.phone}
                              </a>

                            ) : (

                              <span className="not-available">
                                -
                              </span>

                            )}

                          </td>

                          {/* ADDRESS */}

                          <td>

                            <div className="farmer-address">

                              <span>
                                {getAddress(
                                  farmer
                                )}
                              </span>

                            </div>

                          </td>

                          {/* PROFILE */}

                          <td>

                            {profileComplete ? (

                              <span className="profile-status complete">
                                Complete
                              </span>

                            ) : (

                              <span className="profile-status incomplete">
                                Incomplete
                              </span>

                            )}

                          </td>

                          {/* REGISTERED */}

                          <td>

                            <span className="registered-date">

                              {formatDate(
                                farmer.createdAt
                              )}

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

        {/* FOOTER */}

        {!loading &&
          farmers.length > 0 && (

            <div className="farmers-footer">

              <span>
                Showing{" "}
                <strong>
                  {farmers.length}
                </strong>{" "}
                registered{" "}
                {farmers.length === 1
                  ? "farmer"
                  : "farmers"}
              </span>

              <span>
                Data loaded from MongoDB
              </span>

            </div>

          )}

      </main>

    </div>
  );
}

export default AdminFarmers;