import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./FarmerRevenue.css";

const API_BASE = "http://localhost:5000/api";

const FarmerRevenue = () => {
  const navigate = useNavigate();

  const [farmerData, setFarmerData] = useState({
    fullName: "Farmer",
    farmName: "My Farm",
    email: "",
  });

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  /* =========================================================
     LOAD FARMER DATA
     ========================================================= */

  const loadFarmerData = () => {
    try {
      const savedFarmer =
        localStorage.getItem("farmer");

      if (!savedFarmer) {
        navigate("/farmer-login", {
          replace: true,
        });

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

        email: farmer.email || "",
      };

      setFarmerData(farmerInfo);

      return farmerInfo;
    } catch (err) {
      console.error(
        "Unable to load farmer data:",
        err
      );

      navigate("/farmer-login", {
        replace: true,
      });

      return null;
    }
  };

  /* =========================================================
     LOAD ORDERS
     ========================================================= */

  const loadOrders = async (farmerEmail) => {
    if (!farmerEmail) {
      setOrders([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const cleanEmail = String(
        farmerEmail
      )
        .trim()
        .toLowerCase();

      const url =
        `${API_BASE}/orders/farmer/` +
        `${encodeURIComponent(cleanEmail)}`;

      console.log(
        "Loading farmer revenue orders:",
        url
      );

      const response =
        await fetch(url);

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
            `Orders API returned ${response.status}`
        );
      }

      let loadedOrders = [];

      if (Array.isArray(data)) {
        loadedOrders = data;
      } else if (
        Array.isArray(data.orders)
      ) {
        loadedOrders = data.orders;
      } else if (
        Array.isArray(data.data)
      ) {
        loadedOrders = data.data;
      }

      setOrders(loadedOrders);

      console.log(
        "Farmer revenue orders:",
        loadedOrders
      );
    } catch (err) {
      console.error(
        "FAILED TO LOAD FARMER REVENUE:",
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
            "Unable to load revenue data."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  /* =========================================================
     INITIAL LOAD
     ========================================================= */

  useEffect(() => {
    const farmer =
      loadFarmerData();

    if (farmer?.email) {
      loadOrders(farmer.email);
    }

    const handleOrdersUpdated =
      () => {
        if (farmer?.email) {
          loadOrders(
            farmer.email
          );
        }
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
  }, []);

  /* =========================================================
     HELPER FUNCTIONS
     ========================================================= */

  const getAmount = (order) => {
    const rawAmount =
      order.amount ??
      order.totalAmount ??
      order.total ??
      order.price ??
      0;

    const numberAmount = Number(
      String(rawAmount).replace(
        /[₹,\s]/g,
        ""
      )
    );

    return Number.isFinite(
      numberAmount
    )
      ? numberAmount
      : 0;
  };

  const getStatus = (order) => {
    return String(
      order.status || "Pending"
    ).toLowerCase();
  };

  const getOrderDate = (order) => {
    if (order.createdAt) {
      const createdDate =
        new Date(
          order.createdAt
        );

      if (
        !Number.isNaN(
          createdDate.getTime()
        )
      ) {
        return createdDate;
      }
    }

    if (order.date) {
      const parsedDate =
        new Date(order.date);

      if (
        !Number.isNaN(
          parsedDate.getTime()
        )
      ) {
        return parsedDate;
      }
    }

    return new Date();
  };

  const formatCurrency = (
    amount
  ) => {
    return new Intl.NumberFormat(
      "en-IN",
      {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
      }
    ).format(
      Number(amount) || 0
    );
  };

  const formatDate = (
    order
  ) => {
    return getOrderDate(
      order
    ).toLocaleDateString(
      "en-IN",
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }
    );
  };

  /* =========================================================
     CURRENT DATE
     ========================================================= */

  const currentMonth =
    new Date().getMonth();

  const currentYear =
    new Date().getFullYear();

  /* =========================================================
     TOTAL REVENUE
     ========================================================= */

  const totalRevenue =
    useMemo(() => {
      return orders.reduce(
        (total, order) => {
          return (
            total +
            getAmount(order)
          );
        },
        0
      );
    }, [orders]);

  /* =========================================================
     THIS MONTH REVENUE
     ========================================================= */

  const thisMonthRevenue =
    useMemo(() => {
      return orders.reduce(
        (total, order) => {
          const orderDate =
            getOrderDate(order);

          const isCurrentMonth =
            orderDate.getMonth() ===
              currentMonth &&
            orderDate.getFullYear() ===
              currentYear;

          if (!isCurrentMonth) {
            return total;
          }

          return (
            total +
            getAmount(order)
          );
        },
        0
      );
    }, [
      orders,
      currentMonth,
      currentYear,
    ]);

  /* =========================================================
     PENDING AMOUNT
     ========================================================= */

  const pendingAmount =
    useMemo(() => {
      return orders.reduce(
        (total, order) => {
          const status =
            getStatus(order);

          if (
            status === "pending" ||
            status === "processing" ||
            status === "placed" ||
            status === "confirmed"
          ) {
            return (
              total +
              getAmount(order)
            );
          }

          return total;
        },
        0
      );
    }, [orders]);

  /* =========================================================
     MONTHLY REVENUE
     ========================================================= */

  const monthlyRevenue =
    useMemo(() => {
      const today =
        new Date();

      const months = [];

      for (
        let index = 5;
        index >= 0;
        index--
      ) {
        const date =
          new Date(
            today.getFullYear(),
            today.getMonth() -
              index,
            1
          );

        months.push({
          month:
            date.toLocaleDateString(
              "en-IN",
              {
                month: "short",
              }
            ),

          monthNumber:
            date.getMonth(),

          year:
            date.getFullYear(),

          amount: 0,
        });
      }

      orders.forEach(
        (order) => {
          const orderDate =
            getOrderDate(
              order
            );

          const monthItem =
            months.find(
              (item) =>
                item.monthNumber ===
                  orderDate.getMonth() &&
                item.year ===
                  orderDate.getFullYear()
            );

          if (monthItem) {
            monthItem.amount +=
              getAmount(order);
          }
        }
      );

      return months;
    }, [orders]);

  const maxRevenue =
    Math.max(
      ...monthlyRevenue.map(
        (item) =>
          item.amount
      ),
      1
    );

  /* =========================================================
     RECENT TRANSACTIONS
     ========================================================= */

  const transactions =
    useMemo(() => {
      return [...orders]
        .sort(
          (
            firstOrder,
            secondOrder
          ) => {
            return (
              getOrderDate(
                secondOrder
              ).getTime() -
              getOrderDate(
                firstOrder
              ).getTime()
            );
          }
        )
        .slice(0, 10);
    }, [orders]);

  /* =========================================================
     ORDER ID
     ========================================================= */

  const getOrderId = (
    order
  ) => {
    return (
      order.orderId ||
      order._id ||
      order.id ||
      "ORDER"
    );
  };

  /* =========================================================
     CUSTOMER NAME
     ========================================================= */

  const getCustomerName = (
    order
  ) => {
    return (
      order.customerName ||
      order.customer ||
      order.userName ||
      order.fullName ||
      order.user?.fullName ||
      "Customer"
    );
  };

  /* =========================================================
     PRODUCT NAME
     ========================================================= */

  const getProductName = (
    order
  ) => {
    if (order.product) {
      return String(
        order.product
      );
    }

    if (order.productName) {
      return String(
        order.productName
      );
    }

    if (
      Array.isArray(
        order.items
      ) &&
      order.items.length > 0
    ) {
      return order.items
        .map(
          (item) =>
            item.name ||
            item.productName ||
            "Product"
        )
        .join(", ");
    }

    return "Product";
  };

  /* =========================================================
     LOGOUT
     ========================================================= */

  const handleLogout =
    () => {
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

  /* =========================================================
     SUPPORT
     ========================================================= */

  const handleSupport =
    () => {
      alert(
        "For support, please contact:\n\n" +
          "Email: info@bedrafarmhub.com\n" +
          "Phone: +91 9876543210"
      );
    };

  /* =========================================================
     REFRESH
     ========================================================= */

  const handleRefresh =
    () => {
      loadOrders(
        farmerData.email
      );
    };

  /* =========================================================
     RETURN
     ========================================================= */

  return (
    <div className="revenue-page">

      {/* =====================================================
          SIDEBAR
          ===================================================== */}

      <aside className="revenue-sidebar">

        {/* LOGO */}

        <div className="revenue-logo">

          <div className="revenue-logo-text">

            <h2>
              Bedra Agro
            </h2>

            <span>
              CONNECT
            </span>

          </div>

        </div>


        {/* FARMER MINI PROFILE */}

        <div className="revenue-mini">

          <div className="revenue-mini-info">

            <strong>
              {farmerData.fullName}
            </strong>

            <span>
              {farmerData.farmName}
            </span>

          </div>

        </div>


        {/* NAVIGATION */}

        <nav className="revenue-navigation">

          <p className="revenue-menu-title">
            MAIN MENU
          </p>


          <button
            type="button"
            className="revenue-nav-item"
            onClick={() =>
              navigate(
                "/farmer-dashboard"
              )
            }
          >
            <span className="revenue-nav-text">
              Dashboard
            </span>
          </button>


          <button
            type="button"
            className="revenue-nav-item"
            onClick={() =>
              navigate(
                "/farmer-products"
              )
            }
          >
            <span className="revenue-nav-text">
              Products
            </span>
          </button>


          <button
            type="button"
            className="revenue-nav-item"
            onClick={() =>
              navigate(
                "/farmer-orders"
              )
            }
          >
            <span className="revenue-nav-text">
              Orders
            </span>
          </button>


          <button
            type="button"
            className="revenue-nav-item active"
            onClick={() =>
              navigate(
                "/farmer-revenue"
              )
            }
          >
            <span className="revenue-nav-text">
              Revenue
            </span>
          </button>


          <button
            type="button"
            className="revenue-nav-item"
            onClick={() =>
              navigate(
                "/farmer-profile"
              )
            }
          >
            <span className="revenue-nav-text">
              Profile
            </span>
          </button>

        </nav>


        {/* SIDEBAR BOTTOM */}

        <div className="revenue-sidebar-bottom">

          <button
            type="button"
            className="revenue-help"
            onClick={handleSupport}
          >
            <span>
              Help &amp; Support
            </span>
          </button>


          <button
            type="button"
            className="revenue-logout"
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

      <main className="revenue-main">

        {/* HEADER */}

        <header className="revenue-header">

          <div className="revenue-header-content">

            <p>
              FARM FINANCE
            </p>

            <h1>
              Revenue
            </h1>

            <span>
              Monitor your farm earnings
              and sales performance.
            </span>

          </div>


          <button
            type="button"
            className="revenue-refresh-button"
            onClick={handleRefresh}
            disabled={loading}
          >
            {loading
              ? "Loading..."
              : "Refresh"}
          </button>

        </header>


        {/* ERROR */}

        {error && (
          <section className="revenue-error">

            <div className="revenue-error-content">

              <strong>
                Unable to load revenue
              </strong>

              <p>
                {error}
              </p>

            </div>

            <button
              type="button"
              onClick={handleRefresh}
            >
              Try Again
            </button>

          </section>
        )}


        {/* LOADING */}

        {loading ? (

          <section className="revenue-loading">

            <h3>
              Loading revenue...
            </h3>

            <p>
              Getting your latest
              orders from MongoDB.
            </p>

          </section>

        ) : (

          <>

            {/* =================================================
                SUMMARY CARDS
                ================================================= */}

            <section className="revenue-summary">

              <div className="revenue-card">

                <span className="revenue-card-icon">
                  💰
                </span>

                <div>

                  <p>
                    Total Revenue
                  </p>

                  <h2>
                    {formatCurrency(
                      totalRevenue
                    )}
                  </h2>

                  <small>
                    All time earnings
                  </small>

                </div>

              </div>


              <div className="revenue-card">

                <span className="revenue-card-icon">
                  📈
                </span>

                <div>

                  <p>
                    This Month
                  </p>

                  <h2>
                    {formatCurrency(
                      thisMonthRevenue
                    )}
                  </h2>

                  <small>
                    Current month
                  </small>

                </div>

              </div>


              <div className="revenue-card">

                <span className="revenue-card-icon">
                  🛒
                </span>

                <div>

                  <p>
                    Total Sales
                  </p>

                  <h2>
                    {orders.length}
                  </h2>

                  <small>
                    Orders received
                  </small>

                </div>

              </div>


              <div className="revenue-card">

                <span className="revenue-card-icon">
                  ⏳
                </span>

                <div>

                  <p>
                    Pending Amount
                  </p>

                  <h2>
                    {formatCurrency(
                      pendingAmount
                    )}
                  </h2>

                  <small>
                    Awaiting completion
                  </small>

                </div>

              </div>

            </section>


            {/* =================================================
                REVENUE OVERVIEW
                ================================================= */}

            <section className="revenue-chart-card">

              <div className="revenue-section-title">

                <div>

                  <h2>
                    Revenue Overview
                  </h2>

                  <p>
                    Monthly revenue performance
                  </p>

                </div>

                <span className="revenue-period">
                  Last 6 Months
                </span>

              </div>


              <div className="revenue-chart">

                {monthlyRevenue.map(
                  (item) => {

                    const height =
                      (item.amount /
                        maxRevenue) *
                      100;

                    return (
                      <div
                        className="chart-column"
                        key={`${item.month}-${item.year}`}
                      >

                        <div className="chart-value">
                          {formatCurrency(
                            item.amount
                          )}
                        </div>


                        <div className="chart-bar-area">

                          <div
                            className="chart-bar"
                            style={{
                              height:
                                `${Math.max(
                                  height,
                                  item.amount > 0
                                    ? 4
                                    : 0
                                )}%`,
                            }}
                          />

                        </div>


                        <span className="chart-month">
                          {item.month}
                        </span>

                      </div>
                    );
                  }
                )}

              </div>

            </section>


            {/* =================================================
                RECENT TRANSACTIONS
                ================================================= */}

            <section className="transactions-card">

              <div className="revenue-section-title">

                <div>

                  <h2>
                    Recent Transactions
                  </h2>

                  <p>
                    Latest earnings from your
                    orders
                  </p>

                </div>

              </div>


              <div className="transactions-wrapper">

                <table className="transactions-table">

                  <thead>

                    <tr>

                      <th>
                        Order
                      </th>

                      <th>
                        Product
                      </th>

                      <th>
                        Customer
                      </th>

                      <th>
                        Amount
                      </th>

                      <th>
                        Date
                      </th>

                      <th>
                        Status
                      </th>

                    </tr>

                  </thead>


                  <tbody>

                    {transactions.length > 0 ? (

                      transactions.map(
                        (
                          transaction,
                          index
                        ) => {

                          const status =
                            String(
                              transaction.status ||
                                "Pending"
                            );

                          const normalizedStatus =
                            status.toLowerCase();

                          const isCompleted =
                            normalizedStatus ===
                              "completed" ||
                            normalizedStatus ===
                              "delivered" ||
                            normalizedStatus ===
                              "paid";

                          const transactionId =
                            getOrderId(
                              transaction
                            );

                          return (
                            <tr
                              key={
                                transaction._id ||
                                transaction.id ||
                                transaction.orderId ||
                                `transaction-${index}`
                              }
                            >

                              <td>
                                <strong>
                                  #
                                  {String(
                                    transactionId
                                  ).slice(-8)}
                                </strong>
                              </td>


                              <td>
                                {getProductName(
                                  transaction
                                )}
                              </td>


                              <td>
                                {getCustomerName(
                                  transaction
                                )}
                              </td>


                              <td>
                                <strong>
                                  {formatCurrency(
                                    getAmount(
                                      transaction
                                    )
                                  )}
                                </strong>
                              </td>


                              <td>
                                {formatDate(
                                  transaction
                                )}
                              </td>


                              <td>

                                <span
                                  className={
                                    isCompleted
                                      ? "transaction-status completed"
                                      : `transaction-status ${normalizedStatus}`
                                  }
                                >
                                  {status}
                                </span>

                              </td>

                            </tr>
                          );
                        }
                      )

                    ) : (

                      <tr>

                        <td
                          colSpan="6"
                          className="no-transactions"
                        >

                          <div className="no-transactions-content">

                            

                            <h3>
                              No Transactions Found
                            </h3>

                            <p>
                              Revenue will appear
                              here after customers
                              place orders.
                            </p>

                          </div>

                        </td>

                      </tr>

                    )}

                  </tbody>

                </table>

              </div>

            </section>

          </>

        )}

      </main>

    </div>
  );
};

export default FarmerRevenue;