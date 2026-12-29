import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useNavigate } from "react-router-dom";
import "./AdminOrders.css";

const API_BASE = "http://localhost:5000/api";

const STATUS_OPTIONS = [
  "pending",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
];

/* =========================================================
   HELPER FUNCTIONS
========================================================= */

const normalizeStatus = (status) => {
  const value = String(status || "pending")
    .toLowerCase()
    .trim();

  return STATUS_OPTIONS.includes(value)
    ? value
    : "pending";
};

const formatAmount = (amount) => {
  const number = Number(amount);

  if (!Number.isFinite(number)) {
    return "₹0.00";
  }

  return `₹${number.toFixed(2)}`;
};

const formatDate = (dateValue) => {
  if (!dateValue) {
    return "—";
  }

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getOrderId = (order) => {
  if (!order) {
    return "—";
  }

  const id =
    order._id ||
    order.id ||
    order.orderId;

  if (!id) {
    return "—";
  }

  const value = String(id);

  if (value.length > 12) {
    return `#${value.slice(-8).toUpperCase()}`;
  }

  return `#${value.toUpperCase()}`;
};

const getCustomerName = (order) => {
  return (
    order?.customerName ||
    order?.fullName ||
    order?.userName ||
    order?.customer?.fullName ||
    order?.customer?.name ||
    order?.user?.fullName ||
    order?.user?.name ||
    "Customer"
  );
};

const getCustomerEmail = (order) => {
  return (
    order?.customerEmail ||
    order?.email ||
    order?.customer?.email ||
    order?.user?.email ||
    "No email"
  );
};

const getCustomerPhone = (order) => {
  return (
    order?.customerPhone ||
    order?.phone ||
    order?.mobile ||
    order?.customer?.phone ||
    order?.user?.phone ||
    "No phone"
  );
};

const getOrderItems = (order) => {
  if (Array.isArray(order?.items)) {
    return order.items;
  }

  if (Array.isArray(order?.products)) {
    return order.products;
  }

  if (order?.product) {
    return [order.product];
  }

  return [];
};

const getProductName = (item) => {
  if (!item) {
    return "Product";
  }

  return (
    item.productName ||
    item.name ||
    item.product?.name ||
    item.title ||
    "Product"
  );
};

const getQuantity = (item) => {
  const quantity =
    item?.quantity ??
    item?.qty ??
    item?.count ??
    1;

  return Number(quantity) || 1;
};

const getTotalAmount = (order) => {
  if (!order) {
    return 0;
  }

  if (Number.isFinite(Number(order.totalAmount))) {
    return Number(order.totalAmount);
  }

  if (Number.isFinite(Number(order.total))) {
    return Number(order.total);
  }

  if (Number.isFinite(Number(order.amount))) {
    return Number(order.amount);
  }

  const items = getOrderItems(order);

  return items.reduce((total, item) => {
    const quantity = getQuantity(item);

    const price =
      Number(item?.price) ||
      Number(item?.unitPrice) ||
      Number(item?.product?.price) ||
      0;

    return total + price * quantity;
  }, 0);
};

const getFarmerName = (order, item) => {
  return (
    item?.farmerName ||
    item?.farmer?.fullName ||
    item?.farmer?.name ||
    order?.farmerName ||
    order?.farmer?.fullName ||
    order?.farmer?.name ||
    "Farmer"
  );
};

const getStatusLabel = (status) => {
  const normalized = normalizeStatus(status);

  return (
    normalized.charAt(0).toUpperCase() +
    normalized.slice(1)
  );
};

/* =========================================================
   ADMIN ORDERS
========================================================= */

function AdminOrders() {
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingOrderId, setUpdatingOrderId] =
    useState("");

  /* =======================================================
     LOAD ORDERS
  ======================================================= */

  const loadOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_BASE}/orders`
      );

      if (!response.ok) {
        throw new Error(
          "Failed to load orders"
        );
      }

      const data = await response.json();

      const orderList = Array.isArray(data?.orders)
        ? data.orders
        : Array.isArray(data)
        ? data
        : [];

      setOrders(orderList);
    } catch (err) {
      console.error(
        "Error loading orders:",
        err
      );

      setError(
        err?.message ||
          "Unable to load orders. Please check the backend server."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  /* =======================================================
     INITIAL LOAD
  ======================================================= */

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  /* =======================================================
     ORDERS UPDATED EVENT
  ======================================================= */

  useEffect(() => {
    const handleOrdersUpdated = () => {
      loadOrders();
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
  }, [loadOrders]);

  /* =======================================================
     UPDATE ORDER STATUS
  ======================================================= */

  const updateOrderStatus = async (
    order,
    newStatus
  ) => {
    if (!order?._id) {
      return;
    }

    const normalizedStatus =
      normalizeStatus(newStatus);

    try {
      setUpdatingOrderId(order._id);
      setError("");

      const response = await fetch(
        `${API_BASE}/orders/${order._id}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify({
            status: normalizedStatus,
          }),
        }
      );

      const data = await response
        .json()
        .catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data?.message ||
            "Failed to update order status"
        );
      }

      setOrders((previousOrders) =>
        previousOrders.map(
          (currentOrder) => {
            if (
              currentOrder._id !==
              order._id
            ) {
              return currentOrder;
            }

            return {
              ...currentOrder,
              status: normalizedStatus,
            };
          }
        )
      );

      window.dispatchEvent(
        new Event("ordersUpdated")
      );
    } catch (err) {
      console.error(
        "Error updating order:",
        err
      );

      setError(
        err?.message ||
          "Unable to update the order status."
      );
    } finally {
      setUpdatingOrderId("");
    }
  };

  /* =======================================================
     LOGOUT
  ======================================================= */

  const handleLogout = () => {
    localStorage.removeItem("admin");
    localStorage.removeItem("adminToken");
    localStorage.removeItem(
      "admin_logged_in"
    );
    localStorage.removeItem("token");

    navigate("/");
  };

  /* =======================================================
     ORDER COUNTS
  ======================================================= */

  const orderCounts = useMemo(() => {
    const counts = {
      total: orders.length,
      pending: 0,
      processing: 0,
      shipped: 0,
      delivered: 0,
      cancelled: 0,
    };

    orders.forEach((order) => {
      const status = normalizeStatus(
        order?.status
      );

      if (
        Object.prototype.hasOwnProperty.call(
          counts,
          status
        )
      ) {
        counts[status] += 1;
      }
    });

    return counts;
  }, [orders]);

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <div className="admin-orders-page">

      {/* =================================================
          LEFT ADMIN NAVIGATION
      ================================================= */}

      <aside className="admin-orders-sidebar">

        {/* BRAND */}

        <div className="admin-orders-brand">

          

          <div className="admin-orders-brand-text">
            <h2>BEDRA</h2>
            <p>Agro Connect</p>
            <span>Admin Dashboard</span>
          </div>

        </div>

        {/* NAVIGATION */}

        <nav className="admin-orders-nav">

          <button
            type="button"
            onClick={() =>
              navigate("/admin-dashboard")
            }
          >
            Dashboard
          </button>

          <button
            type="button"
            onClick={() =>
              navigate("/total-users")
            }
          >
            Users
          </button>

          <button
            type="button"
            onClick={() =>
              navigate("/total-farmers")
            }
          >
            Farmers
          </button>

          <button
            type="button"
            onClick={() =>
              navigate("/products")
            }
          >
            Products
          </button>

          <button
            type="button"
            className="active"
            onClick={() =>
              navigate("/orders")
            }
          >
            Orders
          </button>

          <button
            type="button"
            onClick={() =>
              navigate("/reports")
            }
          >
            Reports
          </button>

          {/* CUSTOMER MESSAGES */}

          <button
            type="button"
            className="customer-message-nav"
            onClick={() =>
              navigate("/admin-chat")
            }
          >
            Customer Messages
          </button>

        </nav>

        {/* LOGOUT */}

        <button
          type="button"
          className="admin-orders-logout"
          onClick={handleLogout}
        >
          Logout
        </button>

      </aside>

      {/* =================================================
          MAIN CONTENT
      ================================================= */}

      <main className="admin-orders-main">

        {/* HEADER */}

        <header className="admin-orders-header">

          <div>

            <p className="admin-orders-eyebrow">
              ADMIN MANAGEMENT
            </p>

            <h1>Orders</h1>

            <p className="admin-orders-subtitle">
              Manage customer orders and
              delivery status.
            </p>

          </div>

          <button
            type="button"
            className="admin-orders-refresh"
            onClick={loadOrders}
            disabled={loading}
          >
            {loading
              ? "Refreshing..."
              : "Refresh Orders"}
          </button>

        </header>

        {/* DELIVERY NOTICE */}

        <section className="admin-orders-notice">

          <div className="admin-orders-notice-title">
            Delivery Control
          </div>

          <p>
            Review customer orders and
            update their delivery status
            from this page.
          </p>

        </section>

        {/* SUMMARY CARDS */}

        <section className="admin-orders-summary">

          <div className="admin-orders-summary-card">
            <span>Total Orders</span>
            <strong>
              {orderCounts.total}
            </strong>
          </div>

          <div className="admin-orders-summary-card pending">
            <span>Pending</span>
            <strong>
              {orderCounts.pending}
            </strong>
          </div>

          <div className="admin-orders-summary-card processing">
            <span>Processing</span>
            <strong>
              {orderCounts.processing}
            </strong>
          </div>

          <div className="admin-orders-summary-card shipped">
            <span>Shipped</span>
            <strong>
              {orderCounts.shipped}
            </strong>
          </div>

          <div className="admin-orders-summary-card delivered">
            <span>Delivered</span>
            <strong>
              {orderCounts.delivered}
            </strong>
          </div>

          <div className="admin-orders-summary-card cancelled">
            <span>Cancelled</span>
            <strong>
              {orderCounts.cancelled}
            </strong>
          </div>

        </section>

        {/* ERROR */}

        {error && (
          <div className="admin-orders-error">
            <strong>Error:</strong>{" "}
            {error}
          </div>
        )}

        {/* =================================================
            ORDERS TABLE
        ================================================= */}

        <section className="admin-orders-card">

          <div className="admin-orders-card-header">

            <div>

              <p className="admin-orders-card-label">
                CUSTOMER ORDERS
              </p>

              <h2>
                All Customer Orders
              </h2>

            </div>

            <span className="admin-orders-count">
              {orders.length} Orders
            </span>

          </div>

          {loading ? (
            <div className="admin-orders-state">

              <div className="admin-orders-loader"></div>

              <p>
                Loading customer orders...
              </p>

            </div>
          ) : orders.length === 0 ? (
            <div className="admin-orders-state">

              <h3>
                No Orders Found
              </h3>

              <p>
                Customer orders will appear
                here after they place an
                order.
              </p>

            </div>
          ) : (
            <div className="admin-orders-table-wrapper">

              <table className="admin-orders-table">

                <thead>

                  <tr>
                    <th>Order ID</th>
                    <th>Customer</th>
                    <th>Phone</th>
                    <th>Product</th>
                    <th>Farmer</th>
                    <th>Quantity</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Date</th>
                  </tr>

                </thead>

                <tbody>

                  {orders.map((order) => {

                    const items =
                      getOrderItems(
                        order
                      );

                    const firstItem =
                      items[0] || {};

                    const productName =
                      getProductName(
                        firstItem
                      );

                    const farmerName =
                      getFarmerName(
                        order,
                        firstItem
                      );

                    const quantity =
                      items.reduce(
                        (
                          total,
                          item
                        ) =>
                          total +
                          getQuantity(
                            item
                          ),
                        0
                      );

                    const status =
                      normalizeStatus(
                        order?.status
                      );

                    const isUpdating =
                      updatingOrderId ===
                      order?._id;

                    return (
                      <tr
                        key={
                          order?._id ||
                          Math.random()
                        }
                      >

                        {/* ORDER ID */}

                        <td>
                          <span className="order-id">
                            {getOrderId(
                              order
                            )}
                          </span>
                        </td>

                        {/* CUSTOMER */}

                        <td>

                          <div className="customer-cell">

                            <strong>
                              {getCustomerName(
                                order
                              )}
                            </strong>

                            <span>
                              {getCustomerEmail(
                                order
                              )}
                            </span>

                          </div>

                        </td>

                        {/* PHONE */}

                        <td>

                          <span className="phone-cell">
                            {getCustomerPhone(
                              order
                            )}
                          </span>

                        </td>

                        {/* PRODUCT */}

                        <td>

                          <div className="product-cell">

                            <strong>
                              {productName}
                            </strong>

                            {items.length >
                              1 && (
                              <span>
                                +
                                {items.length -
                                  1}{" "}
                                more
                              </span>
                            )}

                          </div>

                        </td>

                        {/* FARMER */}

                        <td>

                          <span className="farmer-cell">
                            {farmerName}
                          </span>

                        </td>

                        {/* QUANTITY */}

                        <td>

                          <span className="quantity-cell">
                            {quantity}
                          </span>

                        </td>

                        {/* AMOUNT */}

                        <td>

                          <strong className="amount-cell">
                            {formatAmount(
                              getTotalAmount(
                                order
                              )
                            )}
                          </strong>

                        </td>

                        {/* STATUS */}

                        <td>

                          <div className="status-control">

                            <span
                              className={`status-badge status-${status}`}
                            >
                              {getStatusLabel(
                                status
                              )}
                            </span>

                            <select
                              value={status}
                              disabled={
                                isUpdating
                              }
                              onChange={(
                                event
                              ) =>
                                updateOrderStatus(
                                  order,
                                  event.target
                                    .value
                                )
                              }
                              className="status-select"
                            >

                              {STATUS_OPTIONS.map(
                                (
                                  option
                                ) => (
                                  <option
                                    key={
                                      option
                                    }
                                    value={
                                      option
                                    }
                                  >
                                    {getStatusLabel(
                                      option
                                    )}
                                  </option>
                                )
                              )}

                            </select>

                          </div>

                        </td>

                        {/* DATE */}

                        <td>

                          <span className="date-cell">
                            {formatDate(
                              order?.createdAt ||
                                order?.orderDate ||
                                order?.date
                            )}
                          </span>

                        </td>

                      </tr>
                    );
                  })}

                </tbody>

              </table>

            </div>
          )}

        </section>

      </main>

    </div>
  );
}

export default AdminOrders;