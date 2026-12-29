import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import styles from "./FarmerDashboard.module.css";

const API_BASE = "http://localhost:5000/api";

const FarmerDashboard = () => {
  const navigate = useNavigate();

  const [farmer, setFarmer] = useState(null);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);

  const [loading, setLoading] = useState(true);
  const [ordersLoading, setOrdersLoading] = useState(true);

  const [productError, setProductError] = useState("");
  const [orderError, setOrderError] = useState("");

  const [activeMenu, setActiveMenu] = useState("Dashboard");

  /* ============================================================
     PROFILE
  ============================================================ */

  const isProfileComplete = (farmerData) => {
    if (!farmerData) {
      return false;
    }

    const requiredFields = [
      farmerData.fullName,
      farmerData.farmName,
      farmerData.email,
      farmerData.phone,
      farmerData.address,
    ];

    return requiredFields.every(
      (field) =>
        field &&
        String(field).trim() !== ""
    );
  };

  /* ============================================================
     LOAD FARMER
  ============================================================ */

  const loadFarmerData = () => {
    try {
      const storedFarmer =
        localStorage.getItem("farmer");

      if (!storedFarmer) {
        navigate("/farmer-login");
        return null;
      }

      const farmerData =
        JSON.parse(storedFarmer);

      const normalizedFarmer = {
        ...farmerData,

        fullName:
          farmerData.fullName ||
          farmerData.name ||
          "Farmer",

        farmName:
          farmerData.farmName ||
          farmerData.farm ||
          "My Farm",

        email:
          farmerData.email || "",

        phone:
          farmerData.phone || "",

        address:
          farmerData.address ||
          farmerData.location ||
          farmerData.farmAddress ||
          "",
      };

      setFarmer(normalizedFarmer);

      return normalizedFarmer;
    } catch (error) {
      console.error(
        "Error loading farmer:",
        error
      );

      localStorage.removeItem("farmer");

      navigate("/farmer-login");

      return null;
    }
  };

  /* ============================================================
     LOAD PRODUCTS
  ============================================================ */

  const loadProducts = async (farmerData) => {
    try {
      setLoading(true);
      setProductError("");

      if (!farmerData?.email) {
        setProducts([]);
        return;
      }

      const email = encodeURIComponent(
        farmerData.email
      );

      const response = await fetch(
        `${API_BASE}/products/farmer/${email}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message ||
            "Failed to load products."
        );
      }

      const productList = Array.isArray(data)
        ? data
        : data.products || [];

      setProducts(productList);
    } catch (error) {
      console.error(
        "Product loading error:",
        error
      );

      setProductError(
        error.message ||
          "Unable to load products."
      );

      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  /* ============================================================
     LOAD ORDERS
  ============================================================ */

  const loadOrders = async (farmerData) => {
    try {
      setOrdersLoading(true);
      setOrderError("");

      if (!farmerData?.email) {
        setOrders([]);
        return;
      }

      const email = encodeURIComponent(
        farmerData.email
      );

      const response = await fetch(
        `${API_BASE}/orders/farmer/${email}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message ||
            "Failed to load orders."
        );
      }

      const orderList = Array.isArray(data)
        ? data
        : data.orders || [];

      setOrders(orderList);
    } catch (error) {
      console.error(
        "Order loading error:",
        error
      );

      setOrderError(
        error.message ||
          "Unable to load orders."
      );

      setOrders([]);
    } finally {
      setOrdersLoading(false);
    }
  };

  /* ============================================================
     INITIAL LOAD
  ============================================================ */

  useEffect(() => {
    const farmerData = loadFarmerData();

    if (farmerData) {
      loadProducts(farmerData);
      loadOrders(farmerData);
    }
  }, []);

  /* ============================================================
     REFRESH
  ============================================================ */

  const handleRefresh = async () => {
    if (!farmer) {
      return;
    }

    await Promise.all([
      loadProducts(farmer),
      loadOrders(farmer),
    ]);
  };

  /* ============================================================
     REFRESH ORDERS
  ============================================================ */

  const handleRefreshOrders = async () => {
    if (!farmer) {
      return;
    }

    await loadOrders(farmer);
  };

  /* ============================================================
     LOGOUT
  ============================================================ */

  const handleLogout = () => {
    localStorage.removeItem("farmer");
    localStorage.removeItem("farmerToken");
    localStorage.removeItem("farmer_logged_in");
    localStorage.removeItem("token");

    navigate("/farmer-login");
  };

  /* ============================================================
     NAVIGATION
  ============================================================ */

  const handleNavigation = (
    menu,
    path
  ) => {
    setActiveMenu(menu);

    if (path) {
      navigate(path);
    }
  };

  /* ============================================================
     HELP & SUPPORT
  ============================================================ */

  const handleHelpSupport = () => {
    navigate("/chatbot");
  };

  /* ============================================================
     PRODUCT HELPERS
  ============================================================ */

  const getProductName = (product) => {
    return (
      product?.name ||
      "Unnamed Product"
    );
  };

  const getProductStatus = (product) => {
    return (
      product?.approvalStatus ||
      product?.status ||
      "pending"
    ).toLowerCase();
  };

  const getStock = (product) => {
    return product?.stock ?? 0;
  };

  const getPrice = (product) => {
    const price = Number(
      product?.price || 0
    );

    return `₹${price.toLocaleString(
      "en-IN"
    )}`;
  };

  /* ============================================================
     ORDER HELPERS
  ============================================================ */

  const getOrderAmount = (order) => {
    if (
      order?.farmerTotal !== undefined
    ) {
      return Number(
        order.farmerTotal || 0
      );
    }

    if (
      order?.totalAmount !== undefined
    ) {
      return Number(
        order.totalAmount || 0
      );
    }

    if (order?.amount !== undefined) {
      return Number(
        order.amount || 0
      );
    }

    if (Array.isArray(order?.items)) {
      return order.items.reduce(
        (total, item) => {
          const quantity = Number(
            item?.quantity || 0
          );

          const price = Number(
            item?.price || 0
          );

          return (
            total +
            quantity * price
          );
        },
        0
      );
    }

    return 0;
  };

  const getOrderStatus = (order) => {
    return (
      order?.status ||
      order?.orderStatus ||
      "pending"
    ).toLowerCase();
  };

  const formatStatus = (status) => {
    if (!status) {
      return "Pending";
    }

    return (
      status.charAt(0).toUpperCase() +
      status.slice(1)
    );
  };

  const getCustomerName = (order) => {
    return (
      order?.customerName ||
      order?.userName ||
      order?.customer?.fullName ||
      order?.user?.fullName ||
      "Customer"
    );
  };

  const getProductNames = (order) => {
    if (!Array.isArray(order?.items)) {
      return "Product";
    }

    const names = order.items
      .map(
        (item) =>
          item?.productName ||
          item?.name ||
          item?.product?.name
      )
      .filter(Boolean);

    return names.length
      ? names.join(", ")
      : "Product";
  };

  /* ============================================================
     STATISTICS
  ============================================================ */

  const totalProducts =
    products.length;

  const totalOrders =
    orders.length;

  const pendingOrders =
    orders.filter((order) => {
      const status =
        getOrderStatus(order);

      return (
        status === "pending" ||
        status === "confirmed"
      );
    }).length;

  const processingOrders =
    orders.filter((order) => {
      const status =
        getOrderStatus(order);

      return (
        status === "processing" ||
        status === "shipped"
      );
    }).length;

  const totalRevenue =
    orders.reduce(
      (total, order) => {
        const status =
          getOrderStatus(order);

        if (
          status === "cancelled" ||
          status === "canceled" ||
          status === "rejected"
        ) {
          return total;
        }

        return (
          total +
          getOrderAmount(order)
        );
      },
      0
    );

  /* ============================================================
     RECENT ORDERS
  ============================================================ */

  const recentOrders = [...orders]
    .sort((a, b) => {
      const dateA = new Date(
        a?.createdAt ||
          a?.orderDate ||
          a?.date ||
          0
      ).getTime();

      const dateB = new Date(
        b?.createdAt ||
          b?.orderDate ||
          b?.date ||
          0
      ).getTime();

      return dateB - dateA;
    })
    .slice(0, 5);

  /* ============================================================
     PROFILE STATUS
  ============================================================ */

  const profileComplete =
    isProfileComplete(farmer);

  /* ============================================================
     LOADING SCREEN
  ============================================================ */

  if (!farmer) {
    return (
      <div className={styles.loadingPage}>
        <div
          className={
            styles.loadingSpinner
          }
        ></div>

        <p>
          Loading dashboard...
        </p>
      </div>
    );
  }

  /* ============================================================
     RENDER
  ============================================================ */

  return (
    <div className={styles.dashboard}>

      {/* ======================================================
          SIDEBAR
      ====================================================== */}

      <aside className={styles.sidebar}>

        {/* LOGO */}

        <div className={styles.logoSection}>
          <div className={styles.logoText}>
            <h2>Bedra Agro</h2>

            <span>CONNECT</span>
          </div>
        </div>

        <p >
        </p>

        {/* FARMER PROFILE */}

        <div className={styles.farmerProfile}>
          <div
            className={
              styles.farmerProfileInfo
            }
          >
            <strong>
              {farmer.fullName ||
                "Farmer"}
            </strong>

            <span>
              {farmer.farmName ||
                "My Farm"}
            </span>
          </div>
        </div>

        {/* NAVIGATION */}

        <nav className={styles.navigation}>

          <p
            className={
              styles.navigationTitle
            }
          >
            MAIN MENU
          </p>

          <button
            type="button"
            className={`${styles.navItem} ${
              activeMenu === "Dashboard"
                ? styles.active
                : ""
            }`}
            onClick={() =>
              handleNavigation(
                "Dashboard",
                "/farmer-dashboard"
              )
            }
          >
            

            <span>Dashboard</span>
          </button>

          <button
            type="button"
            className={`${styles.navItem} ${
              activeMenu === "Products"
                ? styles.active
                : ""
            }`}
            onClick={() =>
              handleNavigation(
                "Products",
                "/farmer-products"
              )
            }
          >
            

            <span>My Products</span>
          </button>

          <button
            type="button"
            className={`${styles.navItem} ${
              activeMenu === "Orders"
                ? styles.active
                : ""
            }`}
            onClick={() =>
              handleNavigation(
                "Orders",
                "/farmer-orders"
              )
            }
          >
            

            <span>Orders</span>
          </button>

          <button
            type="button"
            className={`${styles.navItem} ${
              activeMenu === "Revenue"
                ? styles.active
                : ""
            }`}
            onClick={() =>
              handleNavigation(
                "Revenue",
                "/farmer-revenue"
              )
            }
          >
            

            <span>Revenue</span>
          </button>

          <button
            type="button"
            className={`${styles.navItem} ${
              activeMenu === "Profile"
                ? styles.active
                : ""
            }`}
            onClick={() =>
              handleNavigation(
                "Profile",
                "/farmer-profile"
              )
            }
          >
            

            <span>My Profile</span>
          </button>

        </nav>

        {/* SIDEBAR BOTTOM */}

        <div
          className={
            styles.sidebarBottom
          }
        >

          <button
            type="button"
            className={
              styles.helpButton
            }
            onClick={handleHelpSupport}
          >
            

            <span>
              Help & Support
            </span>
          </button>

          <button
            type="button"
            className={
              styles.logoutButton
            }
            onClick={handleLogout}
          >
            

            <span>Logout</span>
          </button>

        </div>

      </aside>

      {/* ======================================================
          MAIN
      ====================================================== */}

      <main className={styles.main}>

        {/* HEADER */}

        <header className={styles.header}>

          <div
            className={
              styles.headerContent
            }
          >
            <p
              className={
                styles.headerLabel
              }
            >
              FARMER DASHBOARD
            </p>

            <h1>
              Welcome,{" "}
              {farmer.fullName ||
                "Farmer"}
              !
            </h1>

            <span>
              Manage your farm, products
              and orders easily.
            </span>
          </div>

          <div
            className={
              styles.headerRight
            }
          >

            <button
              type="button"
              className={
                styles.refreshButton
              }
              onClick={handleRefresh}
              disabled={
                loading ||
                ordersLoading
              }
            >
              Refresh
            </button>

            <button
              type="button"
              className={
                styles.headerProfile
              }
              onClick={() =>
                navigate(
                  "/farmer-profile"
                )
              }
            >
              <div
                className={styles.avatar}
              >
                {(
                  farmer.fullName ||
                  "F"
                )
                  .charAt(0)
                  .toUpperCase()}
              </div>

              <div
                className={
                  styles.headerProfileText
                }
              >
                <strong>
                  {farmer.fullName ||
                    "Farmer"}
                </strong>

                <span>
                  {farmer.farmName ||
                    "Farm"}
                </span>
              </div>
            </button>

          </div>

        </header>

        {/* PROFILE WARNING */}

        {!profileComplete && (
          <section
            className={
              styles.profileWarning
            }
          >
            <div
              className={
                styles.warningIcon
              }
            >
              !
            </div>

            <div
              className={
                styles.warningContent
              }
            >
              <strong>
                Update your profile
              </strong>

              <p>
                Please complete your
                profile information
                before adding products.
              </p>
            </div>

            <button
              type="button"
              onClick={() =>
                navigate(
                  "/farmer-profile"
                )
              }
            >
              Update Profile
            </button>
          </section>
        )}

        {/* ====================================================
            STATISTICS
        ==================================================== */}

        <section
          className={styles.statsGrid}
        >

          <div className={styles.statCard}>
            <div
              className={`${styles.statIcon} ${styles.green}`}
            >
              P
            </div>

            <div
              className={
                styles.statContent
              }
            >
              <span>
                Total Products
              </span>

              <strong>
                {totalProducts}
              </strong>
            </div>
          </div>

          <div className={styles.statCard}>
            <div
              className={`${styles.statIcon} ${styles.blue}`}
            >
              O
            </div>

            <div
              className={
                styles.statContent
              }
            >
              <span>
                Total Orders
              </span>

              <strong>
                {totalOrders}
              </strong>
            </div>
          </div>

          <div className={styles.statCard}>
            <div
              className={`${styles.statIcon} ${styles.orange}`}
            >
              P
            </div>

            <div
              className={
                styles.statContent
              }
            >
              <span>
                Pending Orders
              </span>

              <strong>
                {pendingOrders}
              </strong>
            </div>
          </div>

          <div className={styles.statCard}>
            <div
              className={`${styles.statIcon} ${styles.purple}`}
            >
              S
            </div>

            <div
              className={
                styles.statContent
              }
            >
              <span>
                Processing
              </span>

              <strong>
                {processingOrders}
              </strong>
            </div>
          </div>

          <div className={styles.statCard}>
            <div
              className={`${styles.statIcon} ${styles.yellow}`}
            >
              R
            </div>

            <div
              className={
                styles.statContent
              }
            >
              <span>
                Total Revenue
              </span>

              <strong>
                ₹
                {totalRevenue.toLocaleString(
                  "en-IN"
                )}
              </strong>
            </div>
          </div>

        </section>

        {/* ====================================================
            FARM DETAILS
        ==================================================== */}

        <section
          className={styles.farmSection}
        >

          <div
            className={
              styles.sectionHeader
            }
          >
            <div>
              <p
                className={
                  styles.sectionLabel
                }
              >
                FARM INFORMATION
              </p>

              <h2>
                Your Farm Details
              </h2>
            </div>

            <button
              type="button"
              className={
                styles.profileButton
              }
              onClick={() =>
                navigate(
                  "/farmer-profile"
                )
              }
            >
              Edit Profile
            </button>
          </div>

          <div
            className={
              styles.farmDetails
            }
          >

            <div className={styles.detailItem}>
              <span>
                Farmer Name
              </span>

              <strong>
                {farmer.fullName ||
                  "Not provided"}
              </strong>
            </div>

            <div className={styles.detailItem}>
              <span>
                Farm Name
              </span>

              <strong>
                {farmer.farmName ||
                  "Not provided"}
              </strong>
            </div>

            <div className={styles.detailItem}>
              <span>Email</span>

              <strong>
                {farmer.email ||
                  "Not provided"}
              </strong>
            </div>

            <div className={styles.detailItem}>
              <span>Phone</span>

              <strong>
                {farmer.phone ||
                  "Not provided"}
              </strong>
            </div>

            <div className={styles.detailItem}>
              <span>Address</span>

              <strong>
                {farmer.address ||
                  "Not provided"}
              </strong>
            </div>

            <div className={styles.detailItem}>
              <span>
                Profile Status
              </span>

              <strong
                className={
                  profileComplete
                    ? styles.profileComplete
                    : styles.profileIncomplete
                }
              >
                {profileComplete
                  ? "Complete"
                  : "Incomplete"}
              </strong>
            </div>

          </div>

        </section>

        {/* ====================================================
            PRODUCTS + ORDERS
        ==================================================== */}

        <div
          className={
            styles.contentGrid
          }
        >

          {/* PRODUCTS */}

          <section
            className={styles.card}
          >

            <div
              className={
                styles.cardHeader
              }
            >
              <div>
                <p
                  className={
                    styles.sectionLabel
                  }
                >
                  INVENTORY
                </p>

                <h2>
                  Recent Products
                </h2>
              </div>

              <button
                type="button"
                className={
                  styles.viewButton
                }
                onClick={() =>
                  navigate(
                    "/farmer-products"
                  )
                }
              >
                View All
              </button>
            </div>

            {productError && (
              <div
                className={
                  styles.errorMessage
                }
              >
                {productError}
              </div>
            )}

            {loading ? (
              <div
                className={
                  styles.loadingBox
                }
              >
                <div
                  className={
                    styles.smallSpinner
                  }
                ></div>

                <p>
                  Loading products...
                </p>
              </div>
            ) : products.length ===
              0 ? (
              <div
                className={
                  styles.emptyBox
                }
              >
                <div
                  className={
                    styles.emptyIcon
                  }
                >
                  P
                </div>

                <h3>
                  No Products Yet
                </h3>

                <p>
                  Add your first product
                  to start selling.
                </p>

                <button
                  type="button"
                  className={
                    styles.addProductButton
                  }
                  onClick={() =>
                    navigate(
                      "/farmer-products"
                    )
                  }
                >
                  Add Product
                </button>
              </div>
            ) : (
              <div
                className={
                  styles.productList
                }
              >
                {products
                  .slice(0, 5)
                  .map(
                    (
                      product,
                      index
                    ) => {
                      const status =
                        getProductStatus(
                          product
                        );

                      return (
                        <div
                          className={
                            styles.productRow
                          }
                          key={
                            product._id ||
                            product.id ||
                            `product-${index}`
                          }
                        >
                          <div
                            className={
                              styles.productIcon
                            }
                          >
                            P
                          </div>

                          <div
                            className={
                              styles.productInfo
                            }
                          >
                            <strong>
                              {getProductName(
                                product
                              )}
                            </strong>

                            <span>
                              {getPrice(
                                product
                              )}{" "}
                              /{" "}
                              {product.unit ||
                                "kg"}
                            </span>
                          </div>

                          <div
                            className={
                              styles.productStock
                            }
                          >
                            <span>
                              Stock
                            </span>

                            <strong>
                              {getStock(
                                product
                              )}
                            </strong>
                          </div>

                          <span
                            className={`${styles.productStatus} ${
                              styles[
                                `status_${status}`
                              ] || ""
                            }`}
                          >
                            {formatStatus(
                              status
                            )}
                          </span>
                        </div>
                      );
                    }
                  )}
              </div>
            )}

          </section>

          {/* ORDERS */}

          <section
            className={styles.card}
          >

            <div
              className={
                styles.cardHeader
              }
            >
              <div>
                <p
                  className={
                    styles.sectionLabel
                  }
                >
                  SALES
                </p>

                <h2>
                  Recent Orders
                </h2>
              </div>

              <div
                className={
                  styles.orderHeaderActions
                }
              >
                <button
                  type="button"
                  className={
                    styles.smallRefreshButton
                  }
                  onClick={
                    handleRefreshOrders
                  }
                  disabled={
                    ordersLoading
                  }
                >
                  Refresh
                </button>

                <button
                  type="button"
                  className={
                    styles.viewButton
                  }
                  onClick={() =>
                    navigate(
                      "/farmer-orders"
                    )
                  }
                >
                  View All
                </button>
              </div>
            </div>

            {orderError && (
              <div
                className={
                  styles.errorMessage
                }
              >
                {orderError}
              </div>
            )}

            {ordersLoading ? (
              <div
                className={
                  styles.loadingBox
                }
              >
                <div
                  className={
                    styles.smallSpinner
                  }
                ></div>

                <p>
                  Loading orders...
                </p>
              </div>
            ) : recentOrders.length ===
              0 ? (
              <div
                className={
                  styles.emptyBox
                }
              >
                <div
                  className={
                    styles.emptyIcon
                  }
                >
                  O
                </div>

                <h3>
                  No Orders Yet
                </h3>

                <p>
                  Your customer orders
                  will appear here.
                </p>
              </div>
            ) : (
              <div
                className={
                  styles.orderList
                }
              >
                {recentOrders.map(
                  (
                    order,
                    index
                  ) => {
                    const status =
                      getOrderStatus(
                        order
                      );

                    return (
                      <div
                        className={
                          styles.orderRow
                        }
                        key={
                          order._id ||
                          order.id ||
                          `order-${index}`
                        }
                      >
                        <div
                          className={
                            styles.orderIcon
                          }
                        >
                          O
                        </div>

                        <div
                          className={
                            styles.orderInfo
                          }
                        >
                          <strong>
                            {getCustomerName(
                              order
                            )}
                          </strong>

                          <span>
                            {getProductNames(
                              order
                            )}
                          </span>
                        </div>

                        <div
                          className={
                            styles.orderAmount
                          }
                        >
                          ₹
                          {getOrderAmount(
                            order
                          ).toLocaleString(
                            "en-IN"
                          )}
                        </div>

                        <span
                          className={`${styles.orderStatus} ${
                            styles[
                              `status_${status}`
                            ] || ""
                          }`}
                        >
                          {formatStatus(
                            status
                          )}
                        </span>
                      </div>
                    );
                  }
                )}
              </div>
            )}

          </section>

        </div>

        {/* ====================================================
            DELIVERY NOTICE
        ==================================================== */}

        <section
          className={
            styles.deliveryNotice
          }
        >
          <div
            className={
              styles.deliveryIcon
            }
          >
            D
          </div>

          <div>
            <strong>
              Delivery is managed by
              Admin
            </strong>

            <p>
              Once you process an order,
              the admin team will handle
              shipping and delivery.
            </p>
          </div>
        </section>

      </main>
    </div>
  );
};

export default FarmerDashboard;