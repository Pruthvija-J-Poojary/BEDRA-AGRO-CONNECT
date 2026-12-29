import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import { useNavigate } from "react-router-dom";

import "./AdminUsers.css";

// ============================================================
// API CONFIGURATION
// ============================================================

const API_BASE = "http://localhost:5000/api";

// ============================================================
// ADMIN USERS COMPONENT
// ============================================================

function AdminUsers() {
  const navigate = useNavigate();

  // ==========================================================
  // STATE
  // ==========================================================

  const [users, setUsers] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");

  // ==========================================================
  // GET ADMIN TOKEN
  // ==========================================================

  const getAdminToken = () => {
    return (
      localStorage.getItem("adminToken") ||
      localStorage.getItem("token") ||
      ""
    );
  };

  // ==========================================================
  // LOAD USERS FROM MONGODB
  // ==========================================================

  const loadUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const token = getAdminToken();

      const response = await fetch(
        `${API_BASE}/admin/users`,
        {
          method: "GET",

          headers: {
            "Content-Type": "application/json",

            ...(token
              ? {
                  Authorization: `Bearer ${token}`,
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
            "Unable to load users."
        );
      }

      setUsers(
        Array.isArray(data.users)
          ? data.users
          : []
      );
    } catch (err) {
      console.error(
        "Unable to load admin users:",
        err
      );

      setUsers([]);

      setError(
        err.message ||
          "Unable to connect to backend."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // ==========================================================
  // INITIAL LOAD
  // ==========================================================

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  // ==========================================================
  // SEARCH USERS
  // ==========================================================

  const filteredUsers = useMemo(() => {
    const search = searchTerm
      .trim()
      .toLowerCase();

    if (!search) {
      return users;
    }

    return users.filter((user) => {
      const name =
        user.fullName ||
        user.name ||
        "";

      const email =
        user.email || "";

      const phone =
        user.phone || "";

      const address =
        user.address ||
        user.location ||
        user.deliveryAddress ||
        "";

      const role =
        user.role || "user";

      return (
        String(name)
          .toLowerCase()
          .includes(search) ||

        String(email)
          .toLowerCase()
          .includes(search) ||

        String(phone)
          .toLowerCase()
          .includes(search) ||

        String(address)
          .toLowerCase()
          .includes(search) ||

        String(role)
          .toLowerCase()
          .includes(search)
      );
    });
  }, [users, searchTerm]);

  // ==========================================================
  // CLEAR SEARCH
  // ==========================================================

  const clearSearch = () => {
    setSearchTerm("");
  };

  // ==========================================================
  // LOGOUT
  // ==========================================================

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

  // ==========================================================
  // GET USER INITIAL
  // ==========================================================

  const getInitial = (user) => {
    const name =
      user.fullName ||
      user.name ||
      "User";

    return String(name)
      .charAt(0)
      .toUpperCase();
  };

  // ==========================================================
  // GET ROLE CLASS
  // ==========================================================

  const getRoleClass = (role) => {
    const normalizedRole = String(
      role || "user"
    )
      .toLowerCase()
      .trim();

    if (normalizedRole === "admin") {
      return "admin-role";
    }

    if (normalizedRole === "farmer") {
      return "farmer-role";
    }

    return "user-role";
  };

  // ==========================================================
  // FORMAT DATE
  // ==========================================================

  const formatDate = (date) => {
    if (!date) {
      return "Recently";
    }

    const parsedDate = new Date(date);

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

  // ==========================================================
  // RENDER
  // ==========================================================

  return (
    <div className="admin-page">

      {/* =====================================================
          SIDEBAR
      ===================================================== */}

      <aside className="admin-sidebar">

        {/* ===================================================
            LOGO
        =================================================== */}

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

        {/* ===================================================
            SIDEBAR MENU
        =================================================== */}

        <nav className="admin-menu">

          {/* DASHBOARD */}

          <button
            type="button"
            className="menu-item"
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
            className="menu-item active"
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

        {/* ===================================================
            SIDEBAR BOTTOM
        =================================================== */}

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

      {/* =====================================================
          MAIN CONTENT
      ===================================================== */}

      <main className="admin-main">

        {/* ===================================================
            TOP BAR
        =================================================== */}

        <header className="admin-topbar">

          <div className="welcome-text">

            <p className="welcome-small">
              ADMIN MANAGEMENT
            </p>

            <h2>
              Registered Users
            </h2>

            <p>
              Manage all registered
              customers from MongoDB.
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

        {/* ===================================================
            USERS CONTENT
        =================================================== */}

        <section className="users-container">

          {/* =================================================
              SECTION HEADER
          ================================================= */}

          <div className="section-title">

            <div>

              <h2>
                User Management
              </h2>

              <p>
                View and search registered
                customers from your
                MongoDB database.
              </p>

            </div>

            <button
              type="button"
              className="refresh-button"
              onClick={loadUsers}
              disabled={loading}
            >
              {loading
                ? "Loading..."
                : "↻ Refresh"}
            </button>

          </div>

          {/* =================================================
              ERROR
          ================================================= */}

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
                onClick={loadUsers}
              >
                Retry
              </button>

            </div>
          )}

          {/* =================================================
              USERS CARD
          ================================================= */}

          <div className="users-box">

            {/* =================================================
                BOX HEADER
            ================================================= */}

            <div className="box-header">

              <div>

                <h3>
                  Registered Users
                </h3>

                <p>
                  {filteredUsers.length} of{" "}
                  {users.length} users
                </p>

              </div>

            </div>

            {/* =================================================
                SEARCH
            ================================================= */}

            <div className="users-search-section">

              <div className="users-search-box">

                <span className="search-icon">
                  🔍
                </span>

                <input
                  type="text"
                  value={searchTerm}
                  onChange={(event) =>
                    setSearchTerm(
                      event.target.value
                    )
                  }
                  placeholder="Search users by name, email, phone, address or role..."
                  aria-label="Search users"
                />

                {searchTerm && (
                  <button
                    type="button"
                    className="clear-search-button"
                    onClick={
                      clearSearch
                    }
                    aria-label="Clear search"
                  >
                    ✕
                  </button>
                )}

              </div>

              {searchTerm && (
                <p className="search-result-info">

                  Showing{" "}

                  <strong>
                    {filteredUsers.length}
                  </strong>{" "}

                  matching user
                  {filteredUsers.length !== 1
                    ? "s"
                    : ""}

                </p>
              )}

            </div>

            {/* =================================================
                LOADING
            ================================================= */}

            {loading ? (

              <div className="users-loading">

                <div className="users-loading-spinner" />

                <p>
                  Loading users...
                </p>

              </div>

            ) : users.length === 0 ? (

              /* =================================================
                 EMPTY DATABASE
              ================================================= */

              <div className="users-empty">

                <div className="users-empty-icon">
                  👥
                </div>

                <h3>
                  No users found
                </h3>

                <p>
                  There are no registered
                  users in MongoDB.
                </p>

              </div>

            ) : filteredUsers.length === 0 ? (

              /* =================================================
                 NO SEARCH RESULTS
              ================================================= */

              <div className="users-no-results">

                <div className="users-no-results-icon">
                  🔍
                </div>

                <h3>
                  No matching users
                </h3>

                <p>
                  No users match "
                  {searchTerm}".
                </p>

                <button
                  type="button"
                  className="clear-search-result-button"
                  onClick={
                    clearSearch
                  }
                >
                  Clear Search
                </button>

              </div>

            ) : (

              /* =================================================
                 USERS TABLE
              ================================================= */

              <div className="users-table-wrap">

                <table className="users-table">

                  <thead>

                    <tr>

                      <th>
                        Name
                      </th>

                      <th>
                        Email
                      </th>

                      <th>
                        Phone
                      </th>

                      <th>
                        Address
                      </th>

                      <th>
                        Role
                      </th>

                      <th>
                        Registered
                      </th>

                    </tr>

                  </thead>

                  <tbody>

                    {filteredUsers.map(
                      (user, index) => {

                        const name =
                          user.fullName ||
                          user.name ||
                          "User";

                        const address =
                          user.address ||
                          user.location ||
                          user.deliveryAddress ||
                          "";

                        const role =
                          user.role ||
                          "user";

                        const userKey =
                          user._id ||
                          user.id ||
                          user.email ||
                          `user-${index}`;

                        return (

                          <tr
                            key={userKey}
                          >

                            {/* NAME */}

                            <td>

                              <div className="user-name">

                                <div className="user-avatar">

                                  {getInitial(
                                    user
                                  )}

                                </div>

                                <div className="user-name-details">

                                  <strong className="user-name-text">
                                    {name}
                                  </strong>

                                  {user._id && (
                                    <span className="user-id">
                                      ID:{" "}
                                      {String(
                                        user._id
                                      ).slice(
                                        -8
                                      )}
                                    </span>
                                  )}

                                </div>

                              </div>

                            </td>

                            {/* EMAIL */}

                            <td>

                              <span className="user-email">
                                {user.email ||
                                  "-"}
                              </span>

                            </td>

                            {/* PHONE */}

                            <td>

                              <span className="user-phone">
                                {user.phone ||
                                  "-"}
                              </span>

                            </td>

                            {/* ADDRESS */}

                            <td>

                              <div className="user-address">

                                <span className="address-icon">
                                  📍
                                </span>

                                {address ? (

                                  <span className="user-address-text">
                                    {address}
                                  </span>

                                ) : (

                                  <span className="user-address-empty">
                                    Address not
                                    provided
                                  </span>

                                )}

                              </div>

                            </td>

                            {/* ROLE */}

                            <td>

                              <span
                                className={`user-role ${getRoleClass(
                                  role
                                )}`}
                              >
                                {role}
                              </span>

                            </td>

                            {/* REGISTERED */}

                            <td>

                              <span className="user-date">
                                {formatDate(
                                  user.createdAt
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

          </div>

        </section>

      </main>

    </div>
  );
}

export default AdminUsers;