import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import { useNavigate } from "react-router-dom";

import "./Ecommerce.css";

// ============================================================
// API CONFIGURATION
// ============================================================

const API_BASE = "http://localhost:5000/api";
const SERVER_BASE = "http://localhost:5000";

// ============================================================
// LOCAL STORAGE KEYS
// ============================================================

const CART_STORAGE_KEY = "customerCart";
const ORDERS_STORAGE_KEY = "farmerOrders";

// ============================================================
// IMAGE HELPER
// ============================================================

const getProductImage = (product) => {
  const image =
    product?.image ||
    product?.imageUrl ||
    product?.productImage ||
    "";

  if (!image) {
    return "";
  }

  // Base64 image
  if (image.startsWith("data:image/")) {
    return image;
  }

  // Complete URL
  if (
    image.startsWith("http://") ||
    image.startsWith("https://")
  ) {
    return image;
  }

  // Backend uploaded image
  return `${SERVER_BASE}${
    image.startsWith("/") ? image : `/${image}`
  }`;
};

// ============================================================
// SAFE LOCAL STORAGE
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
      `Failed to read localStorage key "${key}":`,
      error
    );

    return fallback;
  }
};

// ============================================================
// ECOMMERCE COMPONENT
// ============================================================

function Ecommerce() {
  const navigate = useNavigate();

  // ==========================================================
  // USER
  // ==========================================================

  const [user, setUser] = useState(null);

  // ==========================================================
  // PRODUCTS
  // ==========================================================

  const [products, setProducts] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  // ==========================================================
  // REVIEWS
  //
  // Object format:
  //
  // {
  //   productId: {
  //     reviews: [],
  //     reviewCount: 0,
  //     averageRating: 0
  //   }
  // }
  // ==========================================================

  const [productReviews, setProductReviews] =
    useState({});

  const [loadingReviews, setLoadingReviews] =
    useState(false);

  // ==========================================================
  // SEARCH / FILTER
  // ==========================================================

  const [searchTerm, setSearchTerm] = useState("");

  const [selectedCategory, setSelectedCategory] =
    useState("All");

  // ==========================================================
  // CART
  // ==========================================================

  const [cart, setCart] = useState(() =>
    getStoredJSON(CART_STORAGE_KEY, [])
  );

  const [showCart, setShowCart] = useState(false);

  // ==========================================================
  // CHECKOUT
  // ==========================================================

  const [showCheckout, setShowCheckout] =
    useState(false);

  const [customerDetails, setCustomerDetails] =
    useState({
      fullName: "",
      email: "",
      phone: "",
      address: "",
    });

  const [placingOrder, setPlacingOrder] =
    useState(false);

  const [orderMessage, setOrderMessage] =
    useState("");

  // ==========================================================
  // INITIAL USER LOAD
  // ==========================================================

  useEffect(() => {
    const storedUser = getStoredJSON(
      "user",
      null
    );

    setUser(storedUser);

    if (storedUser) {
      setCustomerDetails({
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
    }
  }, []);

  // ==========================================================
  // LOAD APPROVED PRODUCTS
  // ==========================================================

  const loadProducts = useCallback(
    async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `${API_BASE}/products/approved`
        );

        if (!response.ok) {
          throw new Error(
            `Server returned ${response.status}`
          );
        }

        const data =
          await response.json();

        let productList = [];

        if (Array.isArray(data)) {
          productList = data;
        } else if (
          Array.isArray(data.products)
        ) {
          productList = data.products;
        }

        setProducts(productList);
      } catch (err) {
        console.error(
          "Failed to load products:",
          err
        );

        setError(
          "Unable to load products. Please make sure the backend server is running."
        );
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  // ==========================================================
  // LOAD PRODUCT REVIEWS
  //
  // Reviews come from:
  //
  // GET /api/reviews/product/:productId
  //
  // IMPORTANT:
  // We display customerName only.
  // Customer email is NEVER displayed here.
  // ==========================================================

  const loadProductReviews = useCallback(
    async (productList) => {
      if (
        !Array.isArray(productList) ||
        productList.length === 0
      ) {
        setProductReviews({});
        return;
      }

      try {
        setLoadingReviews(true);

        const results =
          await Promise.all(
            productList.map(
              async (product) => {
                const productId =
                  product?._id ||
                  product?.id;

                if (!productId) {
                  return null;
                }

                try {
                  const response =
                    await fetch(
                      `${API_BASE}/reviews/product/${encodeURIComponent(
                        productId
                      )}`
                    );

                  if (!response.ok) {
                    return {
                      productId,
                      reviews: [],
                      reviewCount: 0,
                      averageRating: 0,
                    };
                  }

                  const data =
                    await response.json();

                  return {
                    productId,

                    reviews:
                      Array.isArray(
                        data.reviews
                      )
                        ? data.reviews
                        : [],

                    reviewCount:
                      Number(
                        data.reviewCount ||
                          0
                      ),

                    averageRating:
                      Number(
                        data.averageRating ||
                          0
                      ),
                  };
                } catch (error) {
                  console.error(
                    `Failed to load reviews for product ${productId}:`,
                    error
                  );

                  return {
                    productId,
                    reviews: [],
                    reviewCount: 0,
                    averageRating: 0,
                  };
                }
              }
            )
          );

        const reviewMap = {};

        results.forEach((result) => {
          if (!result) {
            return;
          }

          reviewMap[
            String(result.productId)
          ] = {
            reviews:
              result.reviews,

            reviewCount:
              result.reviewCount,

            averageRating:
              result.averageRating,
          };
        });

        setProductReviews(reviewMap);
      } catch (error) {
        console.error(
          "Failed to load product reviews:",
          error
        );

        setProductReviews({});
      } finally {
        setLoadingReviews(false);
      }
    },
    []
  );

  // ==========================================================
  // LOAD REVIEWS WHEN PRODUCTS CHANGE
  // ==========================================================

  useEffect(() => {
    if (!loading) {
      loadProductReviews(products);
    }
  }, [
    products,
    loading,
    loadProductReviews,
  ]);

  // ==========================================================
  // SAVE CART
  // ==========================================================

  useEffect(() => {
    try {
      localStorage.setItem(
        CART_STORAGE_KEY,
        JSON.stringify(cart)
      );
    } catch (error) {
      console.error(
        "Failed to save cart:",
        error
      );
    }
  }, [cart]);

  // ==========================================================
  // CATEGORIES
  // ==========================================================

  const categories = useMemo(() => {
    const uniqueCategories = [
      ...new Set(
        products
          .map(
            (product) =>
              product.category
          )
          .filter(Boolean)
      ),
    ];

    return ["All", ...uniqueCategories];
  }, [products]);

  // ==========================================================
  // FILTERED PRODUCTS
  // ==========================================================

  const filteredProducts = useMemo(() => {
    const search =
      searchTerm.trim().toLowerCase();

    return products.filter(
      (product) => {
        const name =
          product.name
            ?.toLowerCase() || "";

        const category =
          product.category
            ?.toLowerCase() || "";

        const farmer =
          product.farmerName
            ?.toLowerCase() || "";

        const farm =
          product.farmName
            ?.toLowerCase() || "";

        const matchesSearch =
          !search ||
          name.includes(search) ||
          category.includes(search) ||
          farmer.includes(search) ||
          farm.includes(search);

        const matchesCategory =
          selectedCategory ===
            "All" ||
          product.category ===
            selectedCategory;

        return (
          matchesSearch &&
          matchesCategory
        );
      }
    );
  }, [
    products,
    searchTerm,
    selectedCategory,
  ]);

  // ==========================================================
  // CART COUNT
  // ==========================================================

  const cartCount = useMemo(() => {
    return cart.reduce(
      (total, item) =>
        total +
        Number(
          item.quantity || 0
        ),
      0
    );
  }, [cart]);

  // ==========================================================
  // CART TOTAL
  // ==========================================================

  const cartTotal = useMemo(() => {
    return cart.reduce(
      (total, item) =>
        total +
        Number(
          item.price || 0
        ) *
          Number(
            item.quantity || 0
          ),
      0
    );
  }, [cart]);

  // ==========================================================
  // ADD TO CART
  // ==========================================================

  const addToCart = (product) => {
    if (!product) {
      return;
    }

    const productId =
      product._id ||
      product.id;

    const stock = Number(
      product.stock || 0
    );

    if (stock <= 0) {
      alert(
        "This product is out of stock."
      );

      return;
    }

    setCart((previousCart) => {
      const existingItemIndex =
        previousCart.findIndex(
          (item) =>
            (item._id ||
              item.id) ===
            productId
        );

      if (
        existingItemIndex ===
        -1
      ) {
        return [
          ...previousCart,
          {
            ...product,
            quantity: 1,

            image:
              getProductImage(
                product
              ),
          },
        ];
      }

      const updatedCart = [
        ...previousCart,
      ];

      const existingItem =
        updatedCart[
          existingItemIndex
        ];

      const currentQuantity =
        Number(
          existingItem.quantity ||
            0
        );

      if (
        currentQuantity >=
        stock
      ) {
        alert(
          `Only ${stock} ${
            product.unit ||
            "units"
          } available.`
        );

        return previousCart;
      }

      updatedCart[
        existingItemIndex
      ] = {
        ...existingItem,

        quantity:
          currentQuantity + 1,

        image:
          getProductImage(
            product
          ),
      };

      return updatedCart;
    });
  };

  // ==========================================================
  // REMOVE FROM CART
  // ==========================================================

  const removeFromCart = (
    productId
  ) => {
    setCart(
      (previousCart) =>
        previousCart.filter(
          (item) =>
            (item._id ||
              item.id) !==
            productId
        )
    );
  };

  // ==========================================================
  // UPDATE CART QUANTITY
  // ==========================================================

  const updateQuantity = (
    productId,
    newQuantity
  ) => {
    const quantity =
      Number(newQuantity);

    if (quantity <= 0) {
      removeFromCart(
        productId
      );

      return;
    }

    setCart(
      (previousCart) =>
        previousCart.map(
          (item) => {
            if (
              (item._id ||
                item.id) !==
              productId
            ) {
              return item;
            }

            const stock =
              Number(
                item.stock || 0
              );

            if (
              quantity > stock
            ) {
              alert(
                `Only ${stock} ${
                  item.unit ||
                  "units"
                } available.`
              );

              return {
                ...item,
                quantity:
                  stock,
              };
            }

            return {
              ...item,
              quantity,
            };
          }
        )
    );
  };

  // ==========================================================
  // CLEAR CART
  // ==========================================================

  const clearCart = () => {
    if (cart.length === 0) {
      return;
    }

    const confirmed =
      window.confirm(
        "Are you sure you want to clear the cart?"
      );

    if (confirmed) {
      setCart([]);
    }
  };

  // ==========================================================
  // BUY NOW
  // ==========================================================

  const buyNow = (product) => {
    addToCart(product);

    setShowCart(true);
  };

  // ==========================================================
  // OPEN CHECKOUT
  // ==========================================================

  const openCheckout = () => {
    if (cart.length === 0) {
      alert(
        "Your cart is empty."
      );

      return;
    }

    if (!user) {
      alert(
        "Please login before placing an order."
      );

      navigate(
        "/user-login"
      );

      return;
    }

    setShowCart(false);

    setOrderMessage("");

    setCustomerDetails({
      fullName:
        user.fullName ||
        user.name ||
        "",

      email:
        user.email ||
        "",

      phone:
        user.phone ||
        "",

      address:
        user.address ||
        "",
    });

    setShowCheckout(true);
  };

  // ==========================================================
  // CUSTOMER DETAIL CHANGE
  // ==========================================================

  const handleCustomerChange = (
    event
  ) => {
    const {
      name,
      value,
    } = event.target;

    setCustomerDetails(
      (previous) => ({
        ...previous,
        [name]: value,
      })
    );
  };

  // ==========================================================
  // PLACE ORDER
  // ==========================================================

  const placeOrder = async (
    event
  ) => {
    event.preventDefault();

    if (placingOrder) {
      return;
    }

    if (cart.length === 0) {
      alert(
        "Your cart is empty."
      );

      return;
    }

    if (
      !customerDetails.fullName.trim()
    ) {
      alert(
        "Please enter your full name."
      );

      return;
    }

    if (
      !customerDetails.email.trim()
    ) {
      alert(
        "Please enter your email."
      );

      return;
    }

    if (
      !customerDetails.phone.trim()
    ) {
      alert(
        "Please enter your phone number."
      );

      return;
    }

    if (
      !customerDetails.address.trim()
    ) {
      alert(
        "Please enter your delivery address."
      );

      return;
    }

    try {
      setPlacingOrder(true);
      setOrderMessage("");

      // ======================================================
      // CREATE ORDER ITEMS
      // ======================================================

      const orderItems =
        cart.map(
          (item) => ({
            productId:
              item._id ||
              item.id,

            name:
              item.name || "",

            category:
              item.category ||
              "",

            price:
              Number(
                item.price || 0
              ),

            quantity:
              Number(
                item.quantity || 0
              ),

            unit:
              item.unit ||
              "kg",

            farmerName:
              item.farmerName ||
              "",

            farmerEmail:
              item.farmerEmail ||
              "",

            farmName:
              item.farmName ||
              "",

            image:
              getProductImage(
                item
              ),
          })
        );

      // ======================================================
      // ORDER DATA
      // ======================================================

      const orderData = {
        userId:
          user?._id ||
          user?.id ||
          "",

        userEmail:
          customerDetails.email.trim(),

        customerName:
          customerDetails.fullName.trim(),

        customerPhone:
          customerDetails.phone.trim(),

        items:
          orderItems,

        totalAmount:
          Number(
            cartTotal.toFixed(2)
          ),

        status:
          "pending",

        paymentStatus:
          "pending",

        deliveryAddress:
          customerDetails.address.trim(),
      };

      console.log(
        "Sending order:",
        orderData
      );

      // ======================================================
      // SAVE ORDER TO MONGODB
      // ======================================================

      const response =
        await fetch(
          `${API_BASE}/orders`,
          {
            method: "POST",

            headers: {
              "Content-Type":
                "application/json",
            },

            body: JSON.stringify(
              orderData
            ),
          }
        );

      const data =
        await response.json();

      if (!response.ok) {
        throw new Error(
          data.message ||
            "Failed to place order."
        );
      }

      // ======================================================
      // LOCAL BACKUP
      // ======================================================

      const existingOrders =
        getStoredJSON(
          ORDERS_STORAGE_KEY,
          []
        );

      const savedOrder =
        data.order || {
          ...orderData,

          _id:
            `local-${Date.now()}`,

          createdAt:
            new Date().toISOString(),
        };

      localStorage.setItem(
        ORDERS_STORAGE_KEY,
        JSON.stringify([
          ...existingOrders,
          savedOrder,
        ])
      );

      // ======================================================
      // CLEAR CART
      // ======================================================

      setCart([]);

      // ======================================================
      // CLOSE CHECKOUT
      // ======================================================

      setShowCheckout(false);

      setOrderMessage(
        "Order placed successfully!"
      );

      alert(
        "Order placed successfully!"
      );

      // Refresh products because stock
      // may have changed on backend.
      await loadProducts();
    } catch (err) {
      console.error(
        "Place order error:",
        err
      );

      setOrderMessage(
        err.message ||
          "Failed to place order."
      );

      alert(
        err.message ||
          "Failed to place order. Please try again."
      );
    } finally {
      setPlacingOrder(false);
    }
  };

  // ==========================================================
  // LOGOUT
  // ==========================================================

  const handleLogout = () => {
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

    setUser(null);

    navigate(
      "/user-login"
    );
  };

  // ==========================================================
  // FORMAT PRICE
  // ==========================================================

  const formatPrice = (price) => {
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
  // FORMAT REVIEW DATE
  // ==========================================================

  const formatReviewDate = (
    date
  ) => {
    if (!date) {
      return "";
    }

    const parsedDate =
      new Date(date);

    if (
      Number.isNaN(
        parsedDate.getTime()
      )
    ) {
      return "";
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
  // RENDER REVIEW STARS
  // ==========================================================

  const renderStars = (
    rating
  ) => {
    const numericRating =
      Number(rating || 0);

    return (
      <span
        className="ecommerce-review-stars"
        aria-label={`${numericRating} out of 5 stars`}
      >
        {[1, 2, 3, 4, 5].map(
          (star) => (
            <span
              key={star}
              className={
                star <=
                numericRating
                  ? "review-star filled"
                  : "review-star empty"
              }
            >
              ★
            </span>
          )
        )}
      </span>
    );
  };

  // ==========================================================
  // IMAGE ERROR HANDLER
  // ==========================================================

  const handleImageError = (
    event
  ) => {
    const image =
      event.currentTarget;

    image.style.display =
      "none";

    const parent =
      image.parentElement;

    if (!parent) {
      return;
    }

    const existingFallback =
      parent.querySelector(
        ".ecommerce-image-fallback"
      );

    if (
      existingFallback
    ) {
      existingFallback.style.display =
        "flex";

      return;
    }

    const fallback =
      document.createElement(
        "div"
      );

    fallback.className =
      "ecommerce-image-fallback";

    fallback.textContent =
      "";

    parent.appendChild(
      fallback
    );
  };

  // ==========================================================
  // RENDER
  // ==========================================================

  return (
    <div className="ecommerce-page">

      {/* ======================================================
          HEADER
      ====================================================== */}

      <header className="ecommerce-header">

        <div className="ecommerce-logo">

          

          <div>
            <h1>
              Bedra Agro CONNECT
            </h1>

            <span>
              Farm Fresh Marketplace
            </span>
          </div>

        </div>

        <div className="ecommerce-header-actions">

          {user ? (
            <div className="ecommerce-user-area">

              <span className="welcome-user">
                Welcome,{" "}
                {user.fullName ||
                  user.name ||
                  "Customer"}
              </span>

              <button
                type="button"
                className="profile-button"
                onClick={() =>
                  navigate(
                    "/user-profile"
                  )
                }
              >
                👤
              </button>

              <button
                type="button"
                className="logout-button"
                onClick={
                  handleLogout
                }
              >
                Logout
              </button>

            </div>
          ) : (
            <button
              type="button"
              className="login-button"
              onClick={() =>
                navigate(
                  "/user-login"
                )
              }
            >
              Login
            </button>
          )}

          <button
            type="button"
            className="cart-button"
            onClick={() =>
              setShowCart(true)
            }
          >
            🛒 Cart

            {cartCount > 0 && (
              <span className="cart-count">
                {cartCount}
              </span>
            )}
          </button>

        </div>

      </header>

      {/* ======================================================
          HERO
      ====================================================== */}

      <section className="ecommerce-hero">

        <div className="ecommerce-hero-content">

          <span className="hero-badge">
             Direct From Farmers
          </span>

          <h2>
            Fresh Products.
            <br />
            Direct From the Farm.
          </h2>

          <p>
            Buy fresh and quality
            agricultural products
            directly from local
            farmers.
          </p>

          <button
            type="button"
            className="hero-shop-button"
            onClick={() =>
              document
                .getElementById(
                  "products-section"
                )
                ?.scrollIntoView({
                  behavior:
                    "smooth",
                })
            }
          >
            Shop Now →
          </button>

        </div>

      </section>

      {/* ======================================================
          SEARCH / FILTER
      ====================================================== */}

      <section className="ecommerce-controls">

        <div className="search-box">

          <span className="search-icon">
            🔍
          </span>

          <input
            type="text"
            placeholder="Search products, farmers..."
            value={searchTerm}
            onChange={(event) =>
              setSearchTerm(
                event.target.value
              )
            }
          />

          {searchTerm && (
            <button
              type="button"
              className="clear-search"
              onClick={() =>
                setSearchTerm("")
              }
            >
              ✕
            </button>
          )}

        </div>

        <div className="category-filters">

          {categories.map(
            (category) => (
              <button
                key={category}
                type="button"
                className={
                  selectedCategory ===
                  category
                    ? "category-button active"
                    : "category-button"
                }
                onClick={() =>
                  setSelectedCategory(
                    category
                  )
                }
              >
                {category}
              </button>
            )
          )}

        </div>

      </section>

      {/* ======================================================
          PRODUCTS
      ====================================================== */}

      <main
        id="products-section"
        className="ecommerce-products-section"
      >

        <div className="section-heading">

          <div>
            <h2>
              Fresh From Our Farmers
            </h2>

            <p>
              {filteredProducts.length}{" "}
              product
              {filteredProducts.length !==
              1
                ? "s"
                : ""}{" "}
              available
            </p>
          </div>

          <button
            type="button"
            className="refresh-products-button"
            onClick={async () => {
              await loadProducts();
            }}
            disabled={loading}
          >
            {loading
              ? "Loading..."
              : "↻ Refresh"}
          </button>

        </div>

        {/* ====================================================
            LOADING
        ==================================================== */}

        {loading && (
          <div className="ecommerce-loading">

            <div className="loading-spinner">
              ⏳
            </div>

            <p>
              Loading fresh products...
            </p>

          </div>
        )}

        {/* ====================================================
            ERROR
        ==================================================== */}

        {!loading && error && (
          <div className="ecommerce-error">

            <div className="error-icon">
              ⚠️
            </div>

            <h3>
              Unable to load products
            </h3>

            <p>
              {error}
            </p>

            <button
              type="button"
              onClick={
                loadProducts
              }
            >
              Try Again
            </button>

          </div>
        )}

        {/* ====================================================
            NO PRODUCTS
        ==================================================== */}

        {!loading &&
          !error &&
          filteredProducts.length ===
            0 && (
            <div className="no-products">

              

              <h3>
                No products found
              </h3>

              <p>
                Try changing your search
                or category filter.
              </p>

              <button
                type="button"
                onClick={() => {
                  setSearchTerm("");
                  setSelectedCategory(
                    "All"
                  );
                }}
              >
                Clear Filters
              </button>

            </div>
          )}

        {/* ====================================================
            PRODUCT GRID
        ==================================================== */}

        {!loading &&
          !error &&
          filteredProducts.length >
            0 && (
            <div className="ecommerce-product-grid">

              {filteredProducts.map(
                (product) => {
                  const image =
                    getProductImage(
                      product
                    );

                  const stock =
                    Number(
                      product.stock ||
                        0
                    );

                  const productId =
                    product._id ||
                    product.id;

                  const reviewData =
                    productReviews[
                      String(
                        productId
                      )
                    ] || {
                      reviews: [],
                      reviewCount: 0,
                      averageRating: 0,
                    };

                  const reviews =
                    Array.isArray(
                      reviewData.reviews
                    )
                      ? reviewData.reviews
                      : [];

                  return (
                    <article
                      key={
                        productId
                      }
                      className="ecommerce-product-card"
                    >

                      {/* PRODUCT IMAGE */}

                      <div className="ecommerce-product-image">

                        {image ? (
                          <img
                            src={image}
                            alt={
                              product.name ||
                              "Product"
                            }
                            onError={
                              handleImageError
                            }
                          />
                        ) : (
                          <div className="ecommerce-image-fallback">
                            {product.icon ||
                              ""}
                          </div>
                        )}

                        {stock <= 0 && (
                          <span className="out-of-stock-badge">
                            Out of Stock
                          </span>
                        )}

                        {stock > 0 &&
                          stock <= 5 && (
                            <span className="low-stock-badge">
                              Only {stock} left
                            </span>
                          )}

                      </div>

                      {/* PRODUCT INFORMATION */}

                      <div className="ecommerce-product-content">

                        <div className="product-category">
                          {product.category ||
                            "Farm Product"}
                        </div>

                        <h3>
                          {product.name ||
                            "Unnamed Product"}
                        </h3>

                        <div className="product-farmer">

                          <span>
                            👨‍🌾
                          </span>

                          <div>

                            <strong>
                              {product.farmerName ||
                                "Local Farmer"}
                            </strong>

                            {product.farmName && (
                              <small>
                                {
                                  product.farmName
                                }
                              </small>
                            )}

                          </div>

                        </div>

                        <div className="product-price-row">

                          <div className="product-price">
                            {formatPrice(
                              product.price
                            )}

                            <span>
                              /{" "}
                              {product.unit ||
                                "kg"}
                            </span>
                          </div>

                          <div className="product-stock">
                            {stock > 0
                              ? `${stock} available`
                              : "Out of stock"}
                          </div>

                        </div>

                        {/* ==================================================
                            PRODUCT REVIEW SUMMARY
                        ================================================== */}

                        <div className="ecommerce-product-review-summary">

                          {reviewData.reviewCount >
                          0 ? (
                            <>
                              {renderStars(
                                reviewData.averageRating
                              )}

                              <span className="review-average">
                                {Number(
                                  reviewData.averageRating ||
                                    0
                                ).toFixed(1)}
                              </span>

                              <span className="review-count">
                                (
                                {
                                  reviewData.reviewCount
                                }{" "}
                                review
                                {reviewData.reviewCount !==
                                1
                                  ? "s"
                                  : ""}
                                )
                              </span>
                            </>
                          ) : (
                            <span className="no-review-text">
                              No reviews yet
                            </span>
                          )}

                        </div>

                        <div className="product-actions">

                          <button
                            type="button"
                            className="add-cart-button"
                            disabled={
                              stock <=
                              0
                            }
                            onClick={() =>
                              addToCart(
                                product
                              )
                            }
                          >
                            🛒 Add to Cart
                          </button>

                          <button
                            type="button"
                            className="buy-now-button"
                            disabled={
                              stock <=
                              0
                            }
                            onClick={() =>
                              buyNow(
                                product
                              )
                            }
                          >
                            Buy Now
                          </button>

                        </div>

                        {/* ==================================================
                            CUSTOMER REVIEWS
                            
                            IMPORTANT:
                            Only customerName is displayed.
                            Email is intentionally NOT displayed.
                        ================================================== */}

                        {reviews.length >
                          0 && (
                          <div className="ecommerce-customer-reviews">

                            <div className="ecommerce-reviews-title">
                              <span>
                                💬
                              </span>

                              <strong>
                                Customer Reviews
                              </strong>
                            </div>

                            <div className="ecommerce-review-list">

                              {reviews.map(
                                (
                                  review
                                ) => (
                                  <div
                                    key={
                                      review._id ||
                                      `${productId}-${review.createdAt}`
                                    }
                                    className="ecommerce-review-item"
                                  >

                                    {/* CUSTOMER NAME */}

                                    <div className="ecommerce-review-user">

                                      <div className="ecommerce-review-avatar">
                                        👤
                                      </div>

                                      <div className="ecommerce-review-user-info">

                                        <strong>
                                          {
                                            review.customerName
                                          }
                                        </strong>

                                        <div className="ecommerce-review-rating">

                                          {renderStars(
                                            review.rating
                                          )}

                                        </div>

                                      </div>

                                    </div>

                                    {/* REVIEW COMMENT */}

                                    {review.comment && (
                                      <p className="ecommerce-review-comment">
                                        "
                                        {
                                          review.comment
                                        }
                                        "
                                      </p>
                                    )}

                                    {/* REVIEW DATE */}

                                    {review.createdAt && (
                                      <small className="ecommerce-review-date">
                                        {formatReviewDate(
                                          review.createdAt
                                        )}
                                      </small>
                                    )}

                                  </div>
                                )
                              )}

                            </div>

                          </div>
                        )}

                        {/* ==================================================
                            REVIEWS LOADING
                        ================================================== */}

                        {loadingReviews &&
                          reviews.length ===
                            0 && (
                            <div className="ecommerce-reviews-loading">
                              Loading reviews...
                            </div>
                          )}

                      </div>

                    </article>
                  );
                }
              )}

            </div>
          )}

      </main>

      {/* ======================================================
          CART
      ====================================================== */}

      {showCart && (
        <div
          className="cart-overlay"
          onClick={() =>
            setShowCart(false)
          }
        >

          <aside
            className="cart-drawer"
            onClick={(event) =>
              event.stopPropagation()
            }
          >

            <div className="cart-header">

              <div>
                <h2>
                  Your Cart
                </h2>

                <span>
                  {cartCount} item
                  {cartCount !== 1
                    ? "s"
                    : ""}
                </span>
              </div>

              <button
                type="button"
                className="close-cart"
                onClick={() =>
                  setShowCart(false)
                }
              >
                ✕
              </button>

            </div>

            {/* EMPTY CART */}

            {cart.length === 0 ? (
              <div className="empty-cart">

                <div className="empty-cart-icon">
                  🛒
                </div>

                <h3>
                  Your cart is empty
                </h3>

                <p>
                  Add some fresh products
                  from our farmers.
                </p>

                <button
                  type="button"
                  onClick={() =>
                    setShowCart(false)
                  }
                >
                  Continue Shopping
                </button>

              </div>
            ) : (
              <>

                {/* CART ITEMS */}

                <div className="cart-items">

                  {cart.map(
                    (item) => {
                      const productId =
                        item._id ||
                        item.id;

                      const itemImage =
                        getProductImage(
                          item
                        );

                      const quantity =
                        Number(
                          item.quantity ||
                            0
                        );

                      return (
                        <div
                          key={
                            productId
                          }
                          className="cart-item"
                        >

                          <div className="cart-item-image">

                            {itemImage ? (
                              <img
                                src={
                                  itemImage
                                }
                                alt={
                                  item.name ||
                                  "Product"
                                }
                                onError={
                                  handleImageError
                                }
                              />
                            ) : (
                              <span>
                                {item.icon ||
                                  ""}
                              </span>
                            )}

                          </div>

                          <div className="cart-item-details">

                            <h4>
                              {item.name}
                            </h4>

                            <span>
                              {formatPrice(
                                item.price
                              )}{" "}
                              /{" "}
                              {item.unit ||
                                "kg"}
                            </span>

                            <div className="cart-item-controls">

                              <button
                                type="button"
                                onClick={() =>
                                  updateQuantity(
                                    productId,
                                    quantity -
                                      1
                                  )
                                }
                              >
                                −
                              </button>

                              <span>
                                {quantity}
                              </span>

                              <button
                                type="button"
                                onClick={() =>
                                  updateQuantity(
                                    productId,
                                    quantity +
                                      1
                                  )
                                }
                              >
                                +
                              </button>

                            </div>

                          </div>

                          <div className="cart-item-right">

                            <strong>
                              {formatPrice(
                                Number(
                                  item.price ||
                                    0
                                ) *
                                  quantity
                              )}
                            </strong>

                            <button
                              type="button"
                              className="remove-item"
                              onClick={() =>
                                removeFromCart(
                                  productId
                                )
                              }
                            >
                              Remove
                            </button>

                          </div>

                        </div>
                      );
                    }
                  )}

                </div>

                {/* CART FOOTER */}

                <div className="cart-footer">

                  <button
                    type="button"
                    className="clear-cart-button"
                    onClick={
                      clearCart
                    }
                  >
                    Clear Cart
                  </button>

                  <div className="cart-total">

                    <span>
                      Total
                    </span>

                    <strong>
                      {formatPrice(
                        cartTotal
                      )}
                    </strong>

                  </div>

                  <button
                    type="button"
                    className="checkout-button"
                    onClick={
                      openCheckout
                    }
                  >
                    Proceed to Checkout →
                  </button>

                </div>

              </>
            )}

          </aside>

        </div>
      )}

      {/* ======================================================
          CHECKOUT
      ====================================================== */}

      {showCheckout && (
        <div
          className="checkout-overlay"
          onClick={() =>
            setShowCheckout(false)
          }
        >

          <div
            className="checkout-modal"
            onClick={(event) =>
              event.stopPropagation()
            }
          >

            <div className="checkout-header">

              <div>
                <h2>
                  Checkout
                </h2>

                <p>
                  Complete your delivery
                  details
                </p>
              </div>

              <button
                type="button"
                className="close-checkout"
                onClick={() =>
                  setShowCheckout(
                    false
                  )
                }
              >
                ✕
              </button>

            </div>

            <form
              onSubmit={
                placeOrder
              }
              className="checkout-form"
            >

              {/* FULL NAME */}

              <div className="form-group">

                <label htmlFor="fullName">
                  Full Name
                </label>

                <input
                  id="fullName"
                  name="fullName"
                  type="text"
                  value={
                    customerDetails.fullName
                  }
                  onChange={
                    handleCustomerChange
                  }
                  placeholder="Enter your full name"
                  required
                />

              </div>

              {/* EMAIL */}

              <div className="form-group">

                <label htmlFor="email">
                  Email
                </label>

                <input
                  id="email"
                  name="email"
                  type="email"
                  value={
                    customerDetails.email
                  }
                  onChange={
                    handleCustomerChange
                  }
                  placeholder="Enter your email"
                  required
                />

              </div>

              {/* PHONE */}

              <div className="form-group">

                <label htmlFor="phone">
                  Phone Number
                </label>

                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  value={
                    customerDetails.phone
                  }
                  onChange={
                    handleCustomerChange
                  }
                  placeholder="Enter your phone number"
                  required
                />

              </div>

              {/* ADDRESS */}

              <div className="form-group">

                <label htmlFor="address">
                  Delivery Address
                </label>

                <textarea
                  id="address"
                  name="address"
                  value={
                    customerDetails.address
                  }
                  onChange={
                    handleCustomerChange
                  }
                  placeholder="Enter your complete delivery address"
                  rows="4"
                  required
                />

              </div>

              {/* ORDER SUMMARY */}

              <div className="checkout-summary">

                <h3>
                  Order Summary
                </h3>

                {cart.map(
                  (item) => (
                    <div
                      key={
                        item._id ||
                        item.id
                      }
                      className="checkout-summary-item"
                    >

                      <span>
                        {item.name} ×{" "}
                        {item.quantity}
                      </span>

                      <strong>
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

                    </div>
                  )
                )}

                <div className="checkout-grand-total">

                  <span>
                    Total Amount
                  </span>

                  <strong>
                    {formatPrice(
                      cartTotal
                    )}
                  </strong>

                </div>

              </div>

              {/* PAYMENT INFO */}

              <div className="payment-info">

                <span>
                  💳
                </span>

                <div>

                  <strong>
                    Cash on Delivery
                  </strong>

                  <p>
                    Payment can be
                    completed when your
                    order is delivered.
                  </p>

                </div>

              </div>

              {/* MESSAGE */}

              {orderMessage && (
                <div className="order-message">
                  {orderMessage}
                </div>
              )}

              {/* CHECKOUT BUTTONS */}

              <div className="checkout-actions">

                <button
                  type="button"
                  className="cancel-checkout-button"
                  onClick={() =>
                    setShowCheckout(
                      false
                    )
                  }
                  disabled={
                    placingOrder
                  }
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="place-order-button"
                  disabled={
                    placingOrder
                  }
                >
                  {placingOrder
                    ? "Placing Order..."
                    : `Place Order • ${formatPrice(
                        cartTotal
                      )}`}
                </button>

              </div>

            </form>

          </div>

        </div>
      )}

      {/* ======================================================
          FOOTER
      ====================================================== */}

      <footer className="ecommerce-footer">

        <div>
          <strong>
             Bedra Agro CONNECT
          </strong>

          <p>
            Connecting farmers
            directly with consumers.
          </p>
        </div>

        <div>
          <p>
            ©{" "}
            {new Date().getFullYear()}{" "}
            Bedra Agro CONNECT
          </p>
        </div>

      </footer>

    </div>
  );
}

export default Ecommerce;