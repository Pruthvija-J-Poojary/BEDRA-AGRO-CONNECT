import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import { useNavigate } from "react-router-dom";

import "./FarmerOrders.css";

const API_BASE = "http://localhost:5000/api";

// ============================================================
// HELPERS
// ============================================================

const normalizeStatus = (status) => {
  return String(status || "pending").toLowerCase();
};

const formatAmount = (amount) => {
  const value = Number(amount || 0);

  return `₹${value.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

const formatDate = (date) => {
  if (!date) {
    return "-";
  }

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "-";
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getOrderItems = (order) => {
  if (!order || !Array.isArray(order.items)) {
    return [];
  }

  return order.items;
};

const getProductNames = (order) => {
  const items = getOrderItems(order);

  if (items.length === 0) {
    return "-";
  }

  return items
    .map((item) => {
      return (
        item.productName ||
        item.name ||
        item.product?.name ||
        "Product"
      );
    })
    .join(", ");
};

const getTotalQuantity = (order) => {
  const items = getOrderItems(order);

  return items.reduce((total, item) => {
    return total + Number(item.quantity || 0);
  }, 0);
};

const getFarmerOrderAmount = (order) => {
  if (!order) {
    return 0;
  }

  if (order.totalAmount !== undefined) {
    return Number(order.totalAmount || 0);
  }

  if (order.amount !== undefined) {
    return Number(order.amount || 0);
  }

  const items = getOrderItems(order);

  return items.reduce((total, item) => {
    const price = Number(item.price || 0);
    const quantity = Number(item.quantity || 0);

    return total + price * quantity;
  }, 0);
};

// ============================================================
// COMPONENT
// ============================================================

function FarmerOrders() {
  const navigate = useNavigate();

  const [farmer, setFarmer] = useState(null);

  const [orders, setOrders] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [updatingOrderId, setUpdatingOrderId] =
    useState("");

  // ============================================================
  // REVIEWS
  // ============================================================

  const [reviews, setReviews] = useState([]);

  const [loadingReviews, setLoadingReviews] =
    useState(true);

  const [reviewError, setReviewError] =
    useState("");

  // ============================================================
  // LOAD FARMER
  // ============================================================

  useEffect(() => {
    try {
      const storedFarmer =
        localStorage.getItem("farmer");

      if (!storedFarmer) {
        navigate("/farmer-login", {
          replace: true,
        });

        return;
      }

      const parsedFarmer =
        JSON.parse(storedFarmer);

      if (
        !parsedFarmer ||
        !parsedFarmer.email
      ) {
        navigate("/farmer-login", {
          replace: true,
        });

        return;
      }

      setFarmer(parsedFarmer);
    } catch (err) {
      console.error(
        "Farmer session error:",
        err
      );

      localStorage.removeItem("farmer");
      localStorage.removeItem(
        "farmerToken"
      );
      localStorage.removeItem(
        "farmer_logged_in"
      );
      localStorage.removeItem("token");

      navigate("/farmer-login", {
        replace: true,
      });
    }
  }, [navigate]);

  // ============================================================
  // LOAD ORDERS
  // Backend:
  // GET /api/orders/farmer/:email
  // ============================================================

  const loadOrders = useCallback(
    async () => {
      if (!farmer?.email) {
        return;
      }

      try {
        setLoading(true);
        setError("");

        const email = encodeURIComponent(
          String(farmer.email)
            .trim()
            .toLowerCase()
        );

        const response = await fetch(
          `${API_BASE}/orders/farmer/${email}`
        );

        const responseText =
          await response.text();

        let data = {};

        try {
          data = responseText
            ? JSON.parse(responseText)
            : {};
        } catch {
          data = {};
        }

        if (!response.ok) {
          throw new Error(
            data.message ||
              "Failed to load farmer orders"
          );
        }

        setOrders(
          Array.isArray(data.orders)
            ? data.orders
            : []
        );
      } catch (err) {
        console.error(
          "Load farmer orders error:",
          err
        );

        setOrders([]);

        if (
          err instanceof TypeError &&
          err.message === "Failed to fetch"
        ) {
          setError(
            "Cannot connect to the backend. Make sure the Bedra Farm Hub backend is running on port 5000."
          );
        } else {
          setError(
            err.message ||
              "Unable to load orders."
          );
        }
      } finally {
        setLoading(false);
      }
    },
    [farmer]
  );

  // ============================================================
  // LOAD REVIEWS
  // Backend:
  // GET /api/reviews/farmer/:email
  // ============================================================

  const loadReviews = useCallback(
    async () => {
      if (!farmer?.email) {
        return;
      }

      try {
        setLoadingReviews(true);
        setReviewError("");

        const email = encodeURIComponent(
          String(farmer.email)
            .trim()
            .toLowerCase()
        );

        const response = await fetch(
          `${API_BASE}/reviews/farmer/${email}`
        );

        const responseText =
          await response.text();

        let data = {};

        try {
          data = responseText
            ? JSON.parse(responseText)
            : {};
        } catch {
          data = {};
        }

        if (!response.ok) {
          throw new Error(
            data.message ||
              "Failed to load reviews"
          );
        }

        setReviews(
          Array.isArray(data.reviews)
            ? data.reviews
            : []
        );
      } catch (err) {
        console.error(
          "Load farmer reviews error:",
          err
        );

        setReviews([]);

        setReviewError(
          err.message ||
            "Unable to load reviews."
        );
      } finally {
        setLoadingReviews(false);
      }
    },
    [farmer]
  );

  // ============================================================
  // INITIAL LOAD
  // ============================================================

  useEffect(() => {
    if (!farmer?.email) {
      return;
    }

    loadOrders();
    loadReviews();
  }, [
    farmer,
    loadOrders,
    loadReviews,
  ]);

  // ============================================================
  // LISTEN FOR ORDER UPDATES
  // ============================================================

  useEffect(() => {
    const handleOrdersUpdated = () => {
      loadOrders();
      loadReviews();
    };

    window.addEventListener(
      "ordersUpdated",
      handleOrdersUpdated
    );

    return () => {
      window.removeEventListener(
        "ordersUpdated",
        handleOrdersUpdated
      );
    };
  }, [
    loadOrders,
    loadReviews,
  ]);

  // ============================================================
  // UPDATE ORDER STATUS
  // Backend:
  // PATCH /api/orders/:orderId/status
  //
  // Farmer can only:
  // Pending / Confirmed -> Processing
  //
  // Admin handles:
  // Shipped / Delivered
  // ============================================================

  const updateStatus = async (
    order,
    newStatus
  ) => {
    if (!order?._id) {
      return;
    }

    const status =
      normalizeStatus(newStatus);

    if (status !== "processing") {
      alert(
        "Farmers can only move orders to Processing. Delivery is managed by Admin."
      );

      return;
    }

    try {
      setUpdatingOrderId(order._id);

      const response = await fetch(
        `${API_BASE}/orders/${order._id}/status`,
        {
          method: "PATCH",

          headers: {
            "Content-Type":
              "application/json",
          },

          body: JSON.stringify({
            status: "processing",
          }),
        }
      );

      const responseText =
        await response.text();

      let data = {};

      try {
        data = responseText
          ? JSON.parse(responseText)
          : {};
      } catch {
        data = {};
      }

      if (!response.ok) {
        throw new Error(
          data.message ||
            "Failed to update order status"
        );
      }

      setOrders(
        (previousOrders) =>
          previousOrders.map(
            (currentOrder) =>
              currentOrder._id ===
              order._id
                ? {
                    ...currentOrder,
                    status:
                      "processing",
                  }
                : currentOrder
          )
      );

      window.dispatchEvent(
        new Event("ordersUpdated")
      );
    } catch (err) {
      console.error(
        "Update farmer order status error:",
        err
      );

      alert(
        err.message ||
          "Unable to update order status."
      );
    } finally {
      setUpdatingOrderId("");
    }
  };

  // ============================================================
  // SUMMARY
  // ============================================================

  const summary = useMemo(() => {
    let pending = 0;

    let processing = 0;

    let delivered = 0;

    let cancelled = 0;

    orders.forEach((order) => {
      const status =
        normalizeStatus(
          order.status
        );

      if (status === "pending") {
        pending++;
      }

      if (status === "confirmed") {
        pending++;
      }

      if (status === "processing") {
        processing++;
      }

      if (status === "delivered") {
        delivered++;
      }

      if (status === "cancelled") {
        cancelled++;
      }
    });

    return {
      total: orders.length,
      pending,
      processing,
      delivered,
      cancelled,
    };
  }, [orders]);

  // ============================================================
  // REVIEW SUMMARY
  // ============================================================

  const reviewSummary = useMemo(() => {
    if (!reviews.length) {
      return {
        count: 0,
        average: 0,
      };
    }

    const totalRating =
      reviews.reduce(
        (sum, review) =>
          sum +
          Number(
            review.rating || 0
          ),
        0
      );

    return {
      count: reviews.length,

      average:
        totalRating /
        reviews.length,
    };
  }, [reviews]);

  // ============================================================
  // LOGOUT
  // ============================================================

  const handleLogout = () => {
    localStorage.removeItem(
      "farmer"
    );

    localStorage.removeItem(
      "farmerToken"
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

  // ============================================================
  // SUPPORT
  // ============================================================

  const handleSupport = () => {
    alert(
      "For support, please contact:\n\n" +
        "Email: info@bedrafarmhub.com\n" +
        "Phone: +91 9876543210"
    );
  };

  // ============================================================
  // STATUS ACTION
  // ============================================================

  const renderStatusAction = (
    order
  ) => {
    const status =
      normalizeStatus(
        order.status
      );

    if (
      updatingOrderId ===
      order._id
    ) {
      return (
        <span className="farmer-order-updating">
          Updating...
        </span>
      );
    }

    if (
      status === "pending" ||
      status === "confirmed"
    ) {
      return (
        <button
          type="button"
          className="farmer-process-button"
          onClick={() =>
            updateStatus(
              order,
              "processing"
            )
          }
        >
          Process
        </button>
      );
    }

    if (
      status === "processing" ||
      status === "shipped"
    ) {
      return (
        <span className="farmer-awaiting-admin">
          Awaiting Admin
        </span>
      );
    }

    if (
      status === "delivered"
    ) {
      return (
        <span className="farmer-completed">
          Completed
        </span>
      );
    }

    if (
      status === "cancelled"
    ) {
      return (
        <span className="farmer-cancelled">
          Cancelled
        </span>
      );
    }

    return (
      <span className="farmer-awaiting-admin">
        Awaiting Admin
      </span>
    );
  };

  // ============================================================
  // LOADING FARMER
  // ============================================================

  if (!farmer) {
    return (
      <div className="farmer-orders-loading-page">
        Loading...
      </div>
    );
  }

  // ============================================================
  // JSX
  // ============================================================

  return (
    <div className="farmer-orders-page">

      {/* ======================================================
          SIDEBAR
      ====================================================== */}

      <aside className="farmer-orders-sidebar">

        {/* LOGO */}

        <div className="farmer-orders-logo">

          

          <div>
            <strong>
              Bedra Agro
            </strong>

            <span>
              Farmer Panel
            </span>
          </div>

        </div>


        {/* FARMER PROFILE */}

        <div className="farmer-sidebar-profile">

          
          <div>

            <strong>
              {farmer.fullName ||
                farmer.name ||
                "Farmer"}
            </strong>

            <span>
              {farmer.email}
            </span>

          </div>

        </div>


        {/* NAVIGATION */}

        <nav className="farmer-orders-nav">

          <button
            type="button"
            onClick={() =>
              navigate(
                "/farmer-dashboard"
              )
            }
          >
            

            Dashboard
          </button>


          <button
            type="button"
            onClick={() =>
              navigate(
                "/farmer-products"
              )
            }
          >
           

            My Products
          </button>


          <button
            type="button"
            className="active"
            onClick={() =>
              navigate(
                "/farmer-orders"
              )
            }
          >
            

            Orders
          </button>


          <button
            type="button"
            onClick={() =>
              navigate(
                "/farmer-revenue"
              )
            }
          >
            

            Revenue
          </button>


          <button
            type="button"
            onClick={() =>
              navigate(
                "/farmer-profile"
              )
            }
          >
            

            Profile
          </button>

        </nav>


        {/* SIDEBAR BOTTOM */}

        <div className="farmer-orders-sidebar-bottom">

          <button
            type="button"
            className="farmer-help-button"
            onClick={handleSupport}
          >
            Help &amp; Support
          </button>


          <button
            type="button"
            className="farmer-logout-button"
            onClick={handleLogout}
          >
            Logout
          </button>

        </div>

      </aside>


      {/* ======================================================
          MAIN CONTENT
      ====================================================== */}

      <main className="farmer-orders-main">

        {/* HEADER */}

        <header className="farmer-orders-header">

          <div>

            <div className="farmer-page-label">
              FARMER MANAGEMENT
            </div>

            <h1>
              Orders
            </h1>

            <p>
              Manage customer orders for{" "}
              <strong>
                {farmer.farmName ||
                  farmer.fullName ||
                  "your farm"}
              </strong>
            </p>

          </div>


          <div className="farmer-header-user">

            <div className="farmer-header-avatar">
              {(
                farmer.fullName ||
                farmer.name ||
                "F"
              )
                .charAt(0)
                .toUpperCase()}
            </div>

            <div>

              <strong>
                {farmer.fullName ||
                  farmer.name ||
                  "Farmer"}
              </strong>

              <span>
                {farmer.email}
              </span>

            </div>

          </div>

        </header>


        {/* ====================================================
            SUMMARY
        ==================================================== */}

        <section className="farmer-order-summary">

          <div className="farmer-summary-card">

            <div className="summary-icon">
              ALL
            </div>

            <div>
              <span>
                Total Orders
              </span>

              <strong>
                {summary.total}
              </strong>
            </div>

          </div>


          <div className="farmer-summary-card">

            <div className="summary-icon">
              P
            </div>

            <div>
              <span>
                Pending
              </span>

              <strong>
                {summary.pending}
              </strong>
            </div>

          </div>


          <div className="farmer-summary-card">

            <div className="summary-icon">
              PR
            </div>

            <div>
              <span>
                Processing
              </span>

              <strong>
                {summary.processing}
              </strong>
            </div>

          </div>


          <div className="farmer-summary-card">

            <div className="summary-icon">
              D
            </div>

            <div>
              <span>
                Delivered
              </span>

              <strong>
                {summary.delivered}
              </strong>
            </div>

          </div>

        </section>


        {/* ====================================================
            DELIVERY NOTICE
        ==================================================== */}

        <div className="farmer-delivery-notice">

          <div className="farmer-delivery-notice-icon">
            INFO
          </div>

          <div>

            <strong>
              Delivery is managed by Admin
            </strong>

            <p>
              Farmers can process customer
              orders, but only the Admin can
              mark an order as Shipped or
              Delivered.
            </p>

          </div>

        </div>


        {/* ERROR */}

        {error && (
          <div className="farmer-orders-error">

            <strong>
              Unable to load orders
            </strong>

            <span>
              {error}
            </span>

            <button
              type="button"
              onClick={loadOrders}
            >
              Try Again
            </button>

          </div>
        )}


        {/* ====================================================
            ORDERS
        ==================================================== */}

        <section className="farmer-orders-card">

          <div className="farmer-orders-card-header">

            <div>

              <h2>
                Customer Orders
              </h2>

              <p>
                Orders received from
                customers
              </p>

            </div>


            <button
              type="button"
              className="farmer-refresh-button"
              onClick={() => {
                loadOrders();
                loadReviews();
              }}
              disabled={loading}
            >
              {loading
                ? "Loading..."
                : "Refresh"}
            </button>

          </div>


          {loading ? (

            <div className="farmer-orders-loading-box">

              <div className="farmer-spinner" />

              Loading orders...

            </div>

          ) : orders.length === 0 ? (

            <div className="farmer-orders-empty">

              <div className="empty-icon">
                ORDERS
              </div>

              <h3>
                No Orders Yet
              </h3>

              <p>
                Customer orders will
                appear here.
              </p>

            </div>

          ) : (

            <div className="farmer-orders-table-wrapper">

              <table className="farmer-orders-table">

                <thead>

                  <tr>

                    <th>
                      Order ID
                    </th>

                    <th>
                      Customer
                    </th>

                    <th>
                      Products
                    </th>

                    <th>
                      Quantity
                    </th>

                    <th>
                      Amount
                    </th>

                    <th>
                      Status
                    </th>

                    <th>
                      Date
                    </th>

                    <th>
                      Action
                    </th>

                  </tr>

                </thead>


                <tbody>

                  {orders.map(
                    (order) => {

                      const status =
                        normalizeStatus(
                          order.status
                        );

                      return (

                        <tr
                          key={
                            order._id
                          }
                        >

                          <td>

                            <strong className="order-id">
                              {order.orderId ||
                                order._id}
                            </strong>

                          </td>


                          <td>

                            <div className="customer-cell">

                              <strong>
                                {order.customerName ||
                                  order.userName ||
                                  order.user?.fullName ||
                                  "Customer"}
                              </strong>

                              <span>
                                {order.customerEmail ||
                                  order.userEmail ||
                                  order.user?.email ||
                                  "-"}
                              </span>

                            </div>

                          </td>


                          <td>

                            <div className="product-cell">
                              {getProductNames(
                                order
                              )}
                            </div>

                          </td>


                          <td>
                            {getTotalQuantity(
                              order
                            )}
                          </td>


                          <td>

                            <strong className="order-amount">
                              {formatAmount(
                                getFarmerOrderAmount(
                                  order
                                )
                              )}
                            </strong>

                          </td>


                          <td>

                            <span
                              className={`farmer-status-badge status-${status}`}
                            >
                              {status
                                .charAt(
                                  0
                                )
                                .toUpperCase() +
                                status.slice(
                                  1
                                )}
                            </span>

                          </td>


                          <td>
                            {formatDate(
                              order.createdAt ||
                                order.date
                            )}
                          </td>


                          <td>
                            {renderStatusAction(
                              order
                            )}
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


        {/* ====================================================
            CUSTOMER REVIEWS
        ==================================================== */}

        <section className="farmer-reviews-card">

          <div className="farmer-reviews-header">

            <div>

              <h2>
                Customer Reviews
              </h2>

              <p>
                Reviews submitted for
                your products
              </p>

            </div>


            <div className="farmer-review-summary">

              <strong>
                {reviewSummary.average
                  ? reviewSummary.average.toFixed(
                      1
                    )
                  : "0.0"}
              </strong>

              <span>
                {reviewSummary.count} review
                {reviewSummary.count !== 1
                  ? "s"
                  : ""}
              </span>

            </div>

          </div>


          {loadingReviews ? (

            <div className="farmer-review-loading">
              Loading reviews...
            </div>

          ) : reviewError ? (

            <div className="farmer-review-error">

              {reviewError}

            </div>

          ) : reviews.length === 0 ? (

            <div className="farmer-review-empty">

              <div>
                REVIEWS
              </div>

              <h3>
                No Reviews Yet
              </h3>

              <p>
                Customer reviews for
                your products will
                appear here after
                delivery.
              </p>

            </div>

          ) : (

            <div className="farmer-review-list">

              {reviews.map(
                (review) => {

                  const rating =
                    Number(
                      review.rating ||
                        0
                    );

                  return (

                    <div
                      className="farmer-review-item"
                      key={
                        review._id ||
                        `${review.orderId}-${review.productId}`
                      }
                    >

                      <div className="farmer-review-item-top">

                        <div>

                          <strong>
                            {review.productName ||
                              "Product"}
                          </strong>

                          <div className="review-stars">

                            {Array.from(
                              {
                                length: 5,
                              },
                              (
                                _,
                                index
                              ) =>
                                index <
                                rating
                                  ? "★"
                                  : "☆"
                            ).join("")}

                          </div>

                        </div>


                        <span>
                          {formatDate(
                            review.createdAt
                          )}
                        </span>

                      </div>


                      <p className="review-customer">

                        {review.customerName ||
                          "Customer"}

                      </p>


                      <p className="review-comment">

                        {review.comment ||
                          "No comment provided."}

                      </p>

                    </div>

                  );
                }
              )}

            </div>

          )}

        </section>

      </main>

    </div>
  );
}

export default FarmerOrders;