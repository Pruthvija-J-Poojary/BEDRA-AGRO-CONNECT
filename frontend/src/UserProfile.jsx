
import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import { useNavigate } from "react-router-dom";

import "./UserProfile.css";

// ============================================================
// API CONFIGURATION
// ============================================================

const API_BASE = "http://localhost:5000/api";

// ============================================================
// LOCAL STORAGE
// ============================================================

const USER_STORAGE_KEY = "user";

// ============================================================
// SAFE JSON READER
// ============================================================

const getStoredJSON = (key, fallback) => {
  try {
    const value = localStorage.getItem(key);

    if (!value) {
      return fallback;
    }

    const parsed = JSON.parse(value);

    return parsed ?? fallback;
  } catch (error) {
    console.error(
      `Failed to read localStorage "${key}":`,
      error
    );

    return fallback;
  }
};

// ============================================================
// IMAGE HELPER
// ============================================================

const getProductImage = (image) => {
  if (!image) {
    return "";
  }

  const imageValue = String(image).trim();

  if (!imageValue) {
    return "";
  }

  // Base64 image
  if (imageValue.startsWith("data:image/")) {
    return imageValue;
  }

  // Complete URL
  if (
    imageValue.startsWith("http://") ||
    imageValue.startsWith("https://")
  ) {
    return imageValue;
  }

  // Backend image
  return `http://localhost:5000${
    imageValue.startsWith("/")
      ? imageValue
      : `/${imageValue}`
  }`;
};

// ============================================================
// NORMALIZE ID
// ============================================================

const normalizeId = (value) => {
  if (!value) {
    return "";
  }

  if (typeof value === "object") {
    return String(
      value._id ||
        value.id ||
        ""
    );
  }

  return String(value);
};

// ============================================================
// PRODUCT REVIEW COMPONENT
// ============================================================

function ProductReview({
  orderId,
  productId,
  productName,
}) {
  const user = getStoredJSON(
    USER_STORAGE_KEY,
    null
  );

  const [open, setOpen] =
    useState(false);

  const [rating, setRating] =
    useState(5);

  const [comment, setComment] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  const [checking, setChecking] =
    useState(true);

  const [alreadyReviewed, setAlreadyReviewed] =
    useState(false);

  const [message, setMessage] =
    useState("");

  const userEmail = String(
    user?.email || ""
  )
    .trim()
    .toLowerCase();

  const customerName =
    user?.fullName ||
    user?.name ||
    "Customer";

  const normalizedOrderId =
    normalizeId(orderId);

  const normalizedProductId =
    normalizeId(productId);

  // ==========================================================
  // CHECK WHETHER PRODUCT WAS ALREADY REVIEWED
  // ==========================================================

  useEffect(() => {
    let active = true;

    const checkReview = async () => {
      if (
        !userEmail ||
        !normalizedOrderId ||
        !normalizedProductId
      ) {
        if (active) {
          setChecking(false);
        }

        return;
      }

      try {
        const response = await fetch(
          `${API_BASE}/reviews/user/${encodeURIComponent(
            userEmail
          )}`
        );

        if (!response.ok) {
          if (active) {
            setChecking(false);
          }

          return;
        }

        const data =
          await response.json();

        const reviews = Array.isArray(
          data.reviews
        )
          ? data.reviews
          : Array.isArray(data)
          ? data
          : [];

        const found = reviews.some(
          (review) => {
            return (
              String(
                normalizeId(
                  review.orderId
                )
              ) ===
                String(
                  normalizedOrderId
                ) &&
              String(
                normalizeId(
                  review.productId
                )
              ) ===
                String(
                  normalizedProductId
                )
            );
          }
        );

        if (active) {
          setAlreadyReviewed(found);
          setChecking(false);
        }
      } catch (error) {
        console.error(
          "CHECK REVIEW ERROR:",
          error
        );

        if (active) {
          setChecking(false);
        }
      }
    };

    checkReview();

    return () => {
      active = false;
    };
  }, [
    userEmail,
    normalizedOrderId,
    normalizedProductId,
  ]);

  // ==========================================================
  // SUBMIT REVIEW
  // ==========================================================

  const submitReview = async (event) => {
    event.preventDefault();

    if (!userEmail) {
      setMessage(
        "Please login again before reviewing."
      );

      return;
    }

    if (
      !normalizedOrderId ||
      !normalizedProductId
    ) {
      setMessage(
        "Product or order information is missing."
      );

      return;
    }

    if (!comment.trim()) {
      setMessage(
        "Please write a comment before submitting."
      );

      return;
    }

    try {
      setLoading(true);
      setMessage("");

      const response = await fetch(
        `${API_BASE}/reviews`,
        {
          method: "POST",

          headers: {
            "Content-Type":
              "application/json",
          },

          body: JSON.stringify({
            orderId:
              normalizedOrderId,

            productId:
              normalizedProductId,

            userId:
              user?._id ||
              user?.id ||
              null,

            userEmail,

            customerName,

            rating: Number(rating),

            comment:
              comment.trim(),
          }),
        }
      );

      const data =
        await response.json();

      if (!response.ok) {
        throw new Error(
          data.message ||
            "Unable to submit review."
        );
      }

      setAlreadyReviewed(true);
      setOpen(false);
      setComment("");
      setRating(5);

      setMessage(
        "Review submitted successfully!"
      );
    } catch (error) {
      console.error(
        "SUBMIT REVIEW ERROR:",
        error
      );

      setMessage(
        error.message ||
          "Unable to submit review."
      );
    } finally {
      setLoading(false);
    }
  };

  // ==========================================================
  // REVIEW CHECKING
  // ==========================================================

  if (checking) {
    return null;
  }

  // ==========================================================
  // ALREADY REVIEWED
  // ==========================================================

  if (alreadyReviewed) {
    return (
      <div
        style={{
          marginTop: "14px",
          padding: "10px 14px",
          borderRadius: "10px",
          background: "#ecfdf3",
          color: "#166534",
          fontWeight: 700,
          fontSize: "14px",
        }}
      >
        ⭐ You reviewed this product
      </div>
    );
  }

  // ==========================================================
  // REVIEW FORM
  // ==========================================================

  return (
    <div
      style={{
        marginTop: "14px",
        width: "100%",
      }}
    >
      <button
        type="button"
        onClick={() => {
          setOpen(
            (value) => !value
          );

          setMessage("");
        }}
        style={{
          border: "none",
          borderRadius: "10px",
          padding: "10px 18px",
          background: "#166534",
          color: "white",
          fontWeight: 700,
          cursor: "pointer",
          fontSize: "14px",
        }}
      >
        ⭐{" "}
        {open
          ? "Close Review"
          : "Review Product"}
      </button>

      {open && (
        <form
          onSubmit={submitReview}
          style={{
            marginTop: "12px",
            padding: "16px",
            border:
              "1px solid #d1d5db",
            borderRadius: "12px",
            background: "#ffffff",
          }}
        >
          <strong
            style={{
              display: "block",
              marginBottom: "10px",
            }}
          >
            Review:{" "}
            {productName}
          </strong>

          {/* RATING */}

          <div
            style={{
              marginBottom: "12px",
            }}
          >
            <span
              style={{
                marginRight: "10px",
                fontWeight: 600,
              }}
            >
              Rating:
            </span>

            {[1, 2, 3, 4, 5].map(
              (star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() =>
                    setRating(star)
                  }
                  aria-label={`${star} star rating`}
                  style={{
                    border: "none",
                    background:
                      "transparent",
                    padding: "2px",
                    cursor: "pointer",
                    fontSize: "24px",
                    color:
                      star <= rating
                        ? "#f59e0b"
                        : "#d1d5db",
                  }}
                >
                  ★
                </button>
              )
            )}
          </div>

          {/* COMMENT */}

          <textarea
            value={comment}
            onChange={(event) =>
              setComment(
                event.target.value
              )
            }
            placeholder="Write your feedback about this product..."
            maxLength={1000}
            rows={4}
            style={{
              width: "100%",
              boxSizing:
                "border-box",
              resize: "vertical",
              border:
                "1px solid #d1d5db",
              borderRadius: "8px",
              padding: "10px",
              fontFamily: "inherit",
              marginBottom: "10px",
            }}
          />

          {/* SUBMIT */}

          <button
            type="submit"
            disabled={loading}
            style={{
              border: "none",
              borderRadius: "8px",
              padding:
                "10px 16px",
              background: "#15803d",
              color: "white",
              fontWeight: 700,
              cursor: loading
                ? "not-allowed"
                : "pointer",
              opacity: loading
                ? 0.7
                : 1,
            }}
          >
            {loading
              ? "Submitting..."
              : "Submit Review"}
          </button>

          {message && (
            <p
              style={{
                margin:
                  "10px 0 0",

                color:
                  message
                    .toLowerCase()
                    .includes(
                      "success"
                    )
                    ? "#166534"
                    : "#b91c1c",

                fontWeight: 600,
              }}
            >
              {message}
            </p>
          )}
        </form>
      )}

      {!open && message && (
        <p
          style={{
            margin: "8px 0 0",
            color: "#166534",
            fontWeight: 600,
          }}
        >
          {message}
        </p>
      )}
    </div>
  );
}

// ============================================================
// USER PROFILE COMPONENT
// ============================================================

function UserProfile() {
  const navigate =
    useNavigate();

  // ==========================================================
  // USER
  // ==========================================================

  const [user, setUser] =
    useState(null);

  // ==========================================================
  // EDIT MODE
  // ==========================================================

  const [editing, setEditing] =
    useState(false);

  const [saving, setSaving] =
    useState(false);

  // ==========================================================
  // PROFILE FORM
  // ==========================================================

  const [profile, setProfile] =
    useState({
      fullName: "",
      email: "",
      phone: "",
      address: "",
    });

  // ==========================================================
  // ORDERS
  // ==========================================================

  const [orders, setOrders] =
    useState([]);

  const [ordersLoading, setOrdersLoading] =
    useState(false);

  const [ordersError, setOrdersError] =
    useState("");

  // ==========================================================
  // GENERAL MESSAGE
  // ==========================================================

  const [message, setMessage] =
    useState("");

  // ==========================================================
  // LOAD USER
  // ==========================================================

  useEffect(() => {
    const storedUser =
      getStoredJSON(
        USER_STORAGE_KEY,
        null
      );

    if (!storedUser) {
      navigate("/user-login");
      return;
    }

    setUser(storedUser);

    setProfile({
      fullName:
        storedUser.fullName ||
        storedUser.name ||
        "",

      email:
        storedUser.email ||
        "",

      phone:
        storedUser.phone ||
        "",

      address:
        storedUser.address ||
        "",
    });
  }, [navigate]);

  // ==========================================================
  // LOAD ORDERS
  // ==========================================================

  const loadOrders =
    useCallback(
      async (email) => {
        if (!email) {
          return;
        }

        try {
          setOrdersLoading(true);
          setOrdersError("");

          const encodedEmail =
            encodeURIComponent(
              String(email)
                .trim()
                .toLowerCase()
            );

          const url =
            `${API_BASE}/orders/user/${encodedEmail}`;

          console.log(
            "Loading orders from:",
            url
          );

          const response =
            await fetch(url);

          const responseText =
            await response.text();

          let data = {};

          try {
            data =
              responseText
                ? JSON.parse(
                    responseText
                  )
                : {};
          } catch {
            data = {};
          }

          if (!response.ok) {
            throw new Error(
              data.message ||
                `Orders API returned ${response.status}`
            );
          }

          if (
            Array.isArray(data)
          ) {
            setOrders(data);
          } else if (
            Array.isArray(
              data.orders
            )
          ) {
            setOrders(
              data.orders
            );
          } else {
            setOrders([]);
          }

          console.log(
            "Orders loaded successfully:",
            data
          );
        } catch (error) {
          console.error(
            "FAILED TO LOAD ORDERS:",
            error
          );

          setOrdersError(
            error.message ||
              "Unable to connect to the orders API."
          );
        } finally {
          setOrdersLoading(false);
        }
      },
      []
    );

  useEffect(() => {
    if (user?.email) {
      loadOrders(user.email);
    }
  }, [
    user,
    loadOrders,
  ]);

  // ==========================================================
  // HANDLE PROFILE INPUT
  // ==========================================================

  const handleChange = (
    event
  ) => {
    const {
      name,
      value,
    } = event.target;

    setProfile(
      (previous) => ({
        ...previous,
        [name]: value,
      })
    );
  };

  // ==========================================================
  // VALIDATE PROFILE
  // ==========================================================

  const validateProfile =
    () => {
      if (
        !profile.fullName.trim()
      ) {
        alert(
          "Please enter your full name."
        );

        return false;
      }

      if (
        !profile.email.trim()
      ) {
        alert(
          "Please enter your email."
        );

        return false;
      }

      const emailPattern =
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (
        !emailPattern.test(
          profile.email.trim()
        )
      ) {
        alert(
          "Please enter a valid email address."
        );

        return false;
      }

      if (
        !profile.phone.trim()
      ) {
        alert(
          "Please enter your phone number."
        );

        return false;
      }

      return true;
    };

  // ==========================================================
  // SAVE PROFILE
  // ==========================================================

  const saveProfile =
    async () => {
      if (!validateProfile()) {
        return;
      }

      if (!user) {
        return;
      }

      try {
        setSaving(true);
        setMessage("");

        const oldEmail =
          String(
            user.email || ""
          )
            .trim()
            .toLowerCase();

        const newEmail =
          String(
            profile.email || ""
          )
            .trim()
            .toLowerCase();

        const updatedProfile = {
          fullName:
            profile.fullName.trim(),

          name:
            profile.fullName.trim(),

          email: newEmail,

          phone:
            profile.phone.trim(),

          address:
            profile.address.trim(),
        };

        const url =
          `${API_BASE}/users/profile`;

        console.log(
          "Updating profile:",
          url
        );

        const response =
          await fetch(url, {
            method: "PUT",

            headers: {
              "Content-Type":
                "application/json",
            },

            body: JSON.stringify({
              currentEmail:
                oldEmail,

              ...updatedProfile,
            }),
          });

        const responseText =
          await response.text();

        let data = {};

        try {
          data =
            responseText
              ? JSON.parse(
                  responseText
                )
              : {};
        } catch {
          data = {};
        }

        if (!response.ok) {
          throw new Error(
            data.message ||
              `Profile API returned ${response.status}`
          );
        }

        const serverUser =
          data.user ||
          data.updatedUser ||
          data.data ||
          {};

        const finalUser = {
          ...user,
          ...serverUser,

          fullName:
            serverUser.fullName ||
            updatedProfile.fullName,

          name:
            serverUser.name ||
            updatedProfile.name,

          email:
            serverUser.email ||
            updatedProfile.email,

          phone:
            serverUser.phone ||
            updatedProfile.phone,

          address:
            serverUser.address ||
            updatedProfile.address,
        };

        // ======================================================
        // SAVE LOCALLY
        // ======================================================

        localStorage.setItem(
          USER_STORAGE_KEY,
          JSON.stringify(
            finalUser
          )
        );

        setUser(finalUser);

        setProfile({
          fullName:
            finalUser.fullName ||
            finalUser.name ||
            "",

          email:
            finalUser.email ||
            "",

          phone:
            finalUser.phone ||
            "",

          address:
            finalUser.address ||
            "",
        });

        setEditing(false);

        setMessage(
          "Profile updated successfully."
        );

        await loadOrders(
          finalUser.email
        );

        setTimeout(() => {
          setMessage("");
        }, 3000);
      } catch (error) {
        console.error(
          "SAVE PROFILE ERROR:",
          error
        );

        setMessage(
          error.message ||
            "Unable to save profile."
        );
      } finally {
        setSaving(false);
      }
    };

  // ==========================================================
  // CANCEL EDIT
  // ==========================================================

  const cancelEdit = () => {
    setProfile({
      fullName:
        user?.fullName ||
        user?.name ||
        "",

      email:
        user?.email ||
        "",

      phone:
        user?.phone ||
        "",

      address:
        user?.address ||
        "",
    });

    setEditing(false);
    setMessage("");
  };

  // ==========================================================
  // LOGOUT
  // ==========================================================

  const handleLogout =
    () => {
      localStorage.removeItem(
        "user"
      );

      localStorage.removeItem(
        "user_logged_in"
      );

      localStorage.removeItem(
        "userToken"
      );

      localStorage.removeItem(
        "token"
      );

      navigate("/user-login");
    };

  // ==========================================================
  // FORMAT PRICE
  // ==========================================================

  const formatPrice =
    (price) => {
      return Number(
        price || 0
      ).toLocaleString(
        "en-IN",
        {
          style: "currency",
          currency: "INR",
          maximumFractionDigits: 2,
        }
      );
    };

  // ==========================================================
  // FORMAT DATE
  // ==========================================================

  const formatDate =
    (date) => {
      if (!date) {
        return "Date unavailable";
      }

      try {
        return new Date(
          date
        ).toLocaleDateString(
          "en-IN",
          {
            day: "2-digit",
            month: "short",
            year: "numeric",
          }
        );
      } catch {
        return "Date unavailable";
      }
    };

  // ==========================================================
  // ORDER STATUS CLASS
  // ==========================================================

  const getStatusClass =
    (status) => {
      switch (
        String(
          status || ""
        ).toLowerCase()
      ) {
        case "delivered":
          return "status-delivered";

        case "shipped":
          return "status-shipped";

        case "processing":
          return "status-processing";

        case "confirmed":
          return "status-confirmed";

        case "cancelled":
          return "status-cancelled";

        default:
          return "status-pending";
      }
    };

  // ==========================================================
  // ORDER SUMMARY
  // ==========================================================

  const totalOrders =
    orders.length;

  const totalSpent =
    useMemo(() => {
      return orders.reduce(
        (total, order) =>
          total +
          Number(
            order.totalAmount || 0
          ),
        0
      );
    }, [orders]);

  const activeOrders =
    useMemo(() => {
      return orders.filter(
        (order) => {
          const status =
            String(
              order.status || ""
            ).toLowerCase();

          return (
            status !==
              "delivered" &&
            status !==
              "cancelled"
          );
        }
      ).length;
    }, [orders]);

  // ==========================================================
  // LOADING USER
  // ==========================================================

  if (!user) {
    return (
      <div className="user-profile-loading">
        <div className="profile-spinner">
          ⏳
        </div>

        <p>
          Loading profile...
        </p>
      </div>
    );
  }

  // ==========================================================
  // RENDER
  // ==========================================================

  return (
    <div className="user-profile-page">

      {/* ====================================================
          HEADER
      ==================================================== */}

      <header className="user-profile-header">

        <div
          className="profile-brand"
          onClick={() =>
            navigate("/ecommerce")
          }
        >
          

          <div>
            <h1>
              Bedra Agro CONNECT
            </h1>

            <span>
              Farm Fresh Marketplace
            </span>
          </div>
        </div>

        <div className="profile-header-actions">

          <button
            type="button"
            className="back-shop-button"
            onClick={() =>
              navigate("/ecommerce")
            }
          >
            🛒 Continue Shopping
          </button>

          <button
            type="button"
            className="profile-logout-button"
            onClick={handleLogout}
          >
            Logout
          </button>

        </div>

      </header>

      {/* ====================================================
          MAIN CONTENT
      ==================================================== */}

      <main className="user-profile-container">

        {/* PAGE TITLE */}

        <div className="profile-page-heading">
          <div>
            <span className="profile-page-label">
              MY ACCOUNT
            </span>

            <h2>
              Customer Profile
            </h2>

            <p>
              Manage your account
              details and view your
              orders.
            </p>
          </div>
        </div>

        {/* SUCCESS / ERROR MESSAGE */}

        {message && (
          <div
            className="profile-success-message"
            style={{
              color:
                message
                  .toLowerCase()
                  .includes(
                    "success"
                  )
                  ? "#166534"
                  : "#b91c1c",
            }}
          >
            {message
              .toLowerCase()
              .includes("success")
              ? "✓"
              : "⚠️"}{" "}
            {message}
          </div>
        )}

        {/* ==================================================
            PROFILE + STATS
        ================================================== */}

        <section className="profile-top-grid">

          {/* PROFILE CARD */}

          <div className="profile-card">

            <div className="profile-card-header">

              <div className="profile-avatar">
                {(
                  profile.fullName ||
                  "C"
                )
                  .charAt(0)
                  .toUpperCase()}
              </div>

              <div>
                <h3>
                  {profile.fullName ||
                    "Customer"}
                </h3>

                <p>
                  {profile.email}
                </p>
              </div>

              {!editing && (
                <button
                  type="button"
                  className="edit-profile-button"
                  onClick={() => {
                    setEditing(true);
                    setMessage("");
                  }}
                >
                  ✏️ Edit
                </button>
              )}

            </div>

            <div className="profile-divider" />

            {/* EDIT FORM */}

            {editing ? (
              <div className="profile-form">

                {/* FULL NAME + EMAIL */}

                <div className="profile-form-row">

                  <div className="profile-form-group">
                    <label>
                      Full Name
                    </label>

                    <input
                      type="text"
                      name="fullName"
                      value={
                        profile.fullName
                      }
                      onChange={
                        handleChange
                      }
                      placeholder="Enter your full name"
                      autoComplete="name"
                    />
                  </div>

                  <div className="profile-form-group">
                    <label>
                      Email
                    </label>

                    <input
                      type="email"
                      name="email"
                      value={
                        profile.email
                      }
                      onChange={
                        handleChange
                      }
                      placeholder="Enter your email"
                      autoComplete="email"
                    />
                  </div>

                </div>

                {/* PHONE + ADDRESS */}

                <div className="profile-form-row">

                  <div className="profile-form-group">
                    <label>
                      Phone Number
                    </label>

                    <input
                      type="tel"
                      name="phone"
                      value={
                        profile.phone
                      }
                      onChange={
                        handleChange
                      }
                      placeholder="Enter your phone number"
                      autoComplete="tel"
                    />
                  </div>

                  <div className="profile-form-group">
                    <label>
                      Delivery Address
                    </label>

                    <input
                      type="text"
                      name="address"
                      value={
                        profile.address
                      }
                      onChange={
                        handleChange
                      }
                      placeholder="Enter your delivery address"
                      autoComplete="street-address"
                    />
                  </div>

                </div>

                {/* ACTION BUTTONS */}

                <div className="profile-edit-actions">

                  <button
                    type="button"
                    className="cancel-profile-button"
                    onClick={
                      cancelEdit
                    }
                    disabled={saving}
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    className="save-profile-button"
                    onClick={
                      saveProfile
                    }
                    disabled={saving}
                  >
                    {saving
                      ? "⏳ Saving..."
                      : "✓ Save Changes"}
                  </button>

                </div>

              </div>
            ) : (

              /* VIEW PROFILE */

              <div className="profile-details">

                {/* FULL NAME */}

                <div className="profile-detail-item">

                  <span className="detail-icon">
                    👤
                  </span>

                  <div>
                    <small>
                      Full Name
                    </small>

                    <strong>
                      {profile.fullName ||
                        "Not provided"}
                    </strong>
                  </div>

                </div>

                {/* EMAIL */}

                <div className="profile-detail-item">

                  <span className="detail-icon">
                    📧
                  </span>

                  <div>
                    <small>
                      Email
                    </small>

                    <strong>
                      {profile.email ||
                        "Not provided"}
                    </strong>
                  </div>

                </div>

                {/* PHONE */}

                <div className="profile-detail-item">

                  <span className="detail-icon">
                    📱
                  </span>

                  <div>
                    <small>
                      Phone
                    </small>

                    <strong>
                      {profile.phone ||
                        "Not provided"}
                    </strong>
                  </div>

                </div>

                {/* ADDRESS */}

                <div className="profile-detail-item profile-address-item">

                  <span className="detail-icon">
                    📍
                  </span>

                  <div>
                    <small>
                      Delivery Address
                    </small>

                    <strong>
                      {profile.address ||
                        "Not provided"}
                    </strong>
                  </div>

                </div>

              </div>
            )}

          </div>

          {/* ACCOUNT STATISTICS */}

          <div className="profile-stats-card">

            <div className="profile-stats-header">

              <span>
                📊
              </span>

              <div>
                <h3>
                  My Activity
                </h3>

                <p>
                  Your marketplace
                  summary
                </p>
              </div>

            </div>

            {/* TOTAL ORDERS */}

            <div className="profile-stat">

              <span className="stat-icon">
                🛍️
              </span>

              <div>
                <strong>
                  {totalOrders}
                </strong>

                <small>
                  Total Orders
                </small>
              </div>

            </div>

            {/* ACTIVE ORDERS */}

            <div className="profile-stat">

              <span className="stat-icon">
                🚚
              </span>

              <div>
                <strong>
                  {activeOrders}
                </strong>

                <small>
                  Active Orders
                </small>
              </div>

            </div>

            {/* TOTAL SPENT */}

            <div className="profile-stat">

              <span className="stat-icon">
                💰
              </span>

              <div>
                <strong>
                  {formatPrice(
                    totalSpent
                  )}
                </strong>

                <small>
                  Total Spent
                </small>
              </div>

            </div>

          </div>

        </section>

        {/* ==================================================
            ORDERS SECTION
        ================================================== */}

        <section className="profile-orders-section">

          <div className="orders-section-heading">

            <div>
              <span>
                📦
              </span>

              <div>
                <h2>
                  My Orders
                </h2>

                <p>
                  Track your recent
                  purchases.
                </p>
              </div>
            </div>

            <button
              type="button"
              className="refresh-orders-button"
              onClick={() =>
                loadOrders(
                  user.email
                )
              }
              disabled={
                ordersLoading
              }
            >
              {ordersLoading
                ? "Loading..."
                : "↻ Refresh"}
            </button>

          </div>

          {/* ORDER ERROR */}

          {ordersError && (
            <div className="orders-error">

              <span>
                ⚠️
              </span>

              <div>
                <strong>
                  Unable to load orders
                </strong>

                <p>
                  {ordersError}
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  loadOrders(
                    user.email
                  )
                }
              >
                Try Again
              </button>

            </div>
          )}

          {/* ORDERS LOADING */}

          {ordersLoading && (
            <div className="orders-loading">

              <div>
                ⏳
              </div>

              <p>
                Loading your orders...
              </p>

            </div>
          )}

          {/* NO ORDERS */}

          {!ordersLoading &&
            !ordersError &&
            orders.length ===
              0 && (

              <div className="no-orders">

                <div className="no-orders-icon">
                  📦
                </div>

                <h3>
                  No orders yet
                </h3>

                <p>
                  Your orders will
                  appear here after
                  you purchase products.
                </p>

                <button
                  type="button"
                  onClick={() =>
                    navigate(
                      "/ecommerce"
                    )
                  }
                >
                  Start Shopping →
                </button>

              </div>
            )}

          {/* ORDER LIST */}

          {!ordersLoading &&
            orders.length > 0 && (

              <div className="orders-list">

                {orders.map(
                  (order) => {

                    const orderId =
                      normalizeId(
                        order._id ||
                          order.id
                      );

                    return (
                      <article
                        key={
                          orderId ||
                          `order-${Math.random()}`
                        }
                        className="order-card"
                      >

                        {/* ORDER HEADER */}

                        <div className="order-card-header">

                          <div>

                            <span className="order-number-label">
                              ORDER
                            </span>

                            <h3>
                              #
                              {String(
                                order.orderId ||
                                  orderId ||
                                  ""
                              ).slice(-8)}
                            </h3>

                          </div>

                          <div className="order-date">

                            <span>
                              📅
                            </span>

                            {formatDate(
                              order.createdAt ||
                                order.date
                            )}

                          </div>

                          <span
                            className={`order-status ${getStatusClass(
                              order.status
                            )}`}
                          >
                            {order.status ||
                              "pending"}
                          </span>

                        </div>

                        {/* ORDER ITEMS */}

                        <div className="order-items">

                          {(order.items ||
                            []
                          ).map(
                            (
                              item,
                              index
                            ) => {

                              const itemImage =
                                getProductImage(
                                  item.image
                                );

                              const itemProductId =
                                normalizeId(
                                  item.productId
                                );

                              return (
                                <div
                                  key={`${orderId}-${itemProductId || index}`}
                                  className="profile-order-item"
                                >

                                  {/* IMAGE */}

                                  <div className="profile-order-image">

                                    {itemImage ? (
                                      <img
                                        src={
                                          itemImage
                                        }
                                        alt={
                                          item.name ||
                                          "Product"
                                        }
                                      />
                                    ) : (
                                      <span>
                                        🌾
                                      </span>
                                    )}

                                  </div>

                                  {/* PRODUCT INFO */}

                                  <div className="profile-order-item-info">

                                    <strong>
                                      {item.name ||
                                        "Product"}
                                    </strong>

                                    <span>
                                      {item.quantity ||
                                        0}{" "}
                                      ×{" "}
                                      {formatPrice(
                                        item.price
                                      )}

                                      {item.unit &&
                                        ` / ${item.unit}`}
                                    </span>

                                    {item.farmerName && (
                                      <small>
                                        {" "}
                                        {
                                          item.farmerName
                                        }
                                      </small>
                                    )}

                                  </div>

                                  {/* ITEM TOTAL */}

                                  <strong className="profile-order-item-total">

                                    {formatPrice(
                                      Number(
                                        item.price ||
                                          0
                                      ) *
                                        Number(
                                          item.quantity ||
                                            0
                                        )
                                    )}

                                  </strong>

                                  {/* REVIEW AFTER DELIVERY */}

                                  {String(
                                    order.status ||
                                      ""
                                  ).toLowerCase() ===
                                    "delivered" && (

                                    <div
                                      className="profile-review-wrapper"
                                      style={{
                                        width:
                                          "100%",
                                        boxSizing:
                                          "border-box",
                                      }}
                                    >

                                      <ProductReview
                                        orderId={
                                          orderId
                                        }

                                        productId={
                                          item.productId
                                        }

                                        productName={
                                          item.name ||
                                          "Product"
                                        }
                                      />

                                    </div>
                                  )}

                                </div>
                              );
                            }
                          )}

                        </div>

                        {/* ORDER FOOTER */}

                        <div className="order-card-footer">

                          {/* PAYMENT */}

                          <div className="order-payment">

                            <span>
                              💳 Payment
                            </span>

                            <strong>
                              {order.paymentStatus ||
                                "pending"}
                            </strong>

                          </div>

                          {/* DELIVERY */}

                          <div className="order-delivery">

                            <span>
                              📍 Delivery
                            </span>

                            <p>
                              {order.deliveryAddress ||
                                profile.address ||
                                "Address not available"}
                            </p>

                          </div>

                          {/* TOTAL */}

                          <div className="order-total">

                            <span>
                              Total
                            </span>

                            <strong>
                              {formatPrice(
                                order.totalAmount
                              )}
                            </strong>

                          </div>

                        </div>

                      </article>
                    );
                  }
                )}

              </div>
            )}

        </section>

      </main>

      {/* ====================================================
          FOOTER
      ==================================================== */}

      <footer className="user-profile-footer">

        <strong>
           Bedra Agro CONNECT
        </strong>

        <p>
          Connecting farmers
          directly with consumers.
        </p>

        <span>
          ©{" "}
          {new Date().getFullYear()}{" "}
          Bedra Agro CONNECT
        </span>

      </footer>

    </div>
  );
}

export default UserProfile;
