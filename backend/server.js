const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const path = require("path");

// ============================================================
// ENVIRONMENT
// ============================================================

dotenv.config();

// ============================================================
// EXPRESS APP
// ============================================================

const app = express();

// ============================================================
// CONFIGURATION
// ============================================================

const PORT =
  process.env.PORT || 5000;

// ============================================================
// MIDDLEWARE
// ============================================================

// ------------------------------------------------------------
// CORS
// ------------------------------------------------------------

app.use(
  cors({
    origin: "http://localhost:5173",

    methods: [
      "GET",
      "POST",
      "PUT",
      "PATCH",
      "DELETE",
      "OPTIONS",
    ],

    allowedHeaders: [
      "Content-Type",
      "Authorization",
    ],
  })
);

// ------------------------------------------------------------
// JSON
//
// Increased limit helps when product images are sent as
// Base64 data URLs.
// ------------------------------------------------------------

app.use(
  express.json({
    limit: "10mb",
  })
);

// ------------------------------------------------------------
// URL ENCODED DATA
// ------------------------------------------------------------

app.use(
  express.urlencoded({
    extended: true,
    limit: "10mb",
  })
);

// ============================================================
// STATIC UPLOADS
// ============================================================
//
// Example:
//
// http://localhost:5000/uploads/products/image.jpg
//
// ============================================================

app.use(
  "/uploads",
  express.static(
    path.join(
      __dirname,
      "uploads"
    )
  )
);

// ============================================================
// IMPORT ROUTES
// ============================================================

const userRoutes =
  require("./routes/userRoutes");

const farmerRoutes =
  require("./routes/farmerRoutes");

const productRoutes =
  require("./routes/productRoutes");

const adminRoutes =
  require("./routes/adminRoutes");

const dashboardRoutes =
  require("./routes/dashboard");

const reportsRoutes =
  require("./routes/reports");

const orderRoutes =
  require("./routes/orderRoutes");

const chatRoutes =
  require("./routes/chatRoutes");

const reviewRoutes = require("./routes/reviewRoutes");

// ============================================================
// API ROUTES
// ============================================================

// ------------------------------------------------------------
// USERS
// ------------------------------------------------------------

app.use(
  "/api/users",
  userRoutes
);

// ------------------------------------------------------------
// FARMERS
// ------------------------------------------------------------

app.use(
  "/api/farmers",
  farmerRoutes
);

// ------------------------------------------------------------
// PRODUCTS
// ------------------------------------------------------------

app.use(
  "/api/products",
  productRoutes
);

// ------------------------------------------------------------
// ADMIN
// ------------------------------------------------------------

app.use(
  "/api/admin",
  adminRoutes
);

// ------------------------------------------------------------
// DASHBOARD
// ------------------------------------------------------------

app.use(
  "/api/dashboard",
  dashboardRoutes
);

// ------------------------------------------------------------
// REPORTS
// ------------------------------------------------------------

app.use(
  "/api/reports",
  reportsRoutes
);

// ------------------------------------------------------------
// ORDERS
// ------------------------------------------------------------

app.use(
  "/api/orders",
  orderRoutes
);

// ------------------------------------------------------------
// CHATBOT
// ------------------------------------------------------------

app.use(
  "/api/chat",
  chatRoutes
);

app.use("/api/reviews", reviewRoutes);

// ============================================================
// HOME ROUTE
// ============================================================

app.get(
  "/",
  (req, res) => {
    res.status(200).json({
      success: true,

      message:
        "Bedra FarmHub backend is running.",

      server:
        `http://localhost:${PORT}`,

      api:
        "http://localhost:5000/api",
    });
  }
);

// ============================================================
// API HEALTH CHECK
// ============================================================

app.get(
  "/api/health",
  (req, res) => {
    res.status(200).json({
      success: true,

      message:
        "Bedra FarmHub API is healthy.",

      mongodb:
        mongoose.connection.readyState ===
        1
          ? "connected"
          : "disconnected",

      timestamp:
        new Date().toISOString(),
    });
  }
);

// ============================================================
// UPLOAD TEST
// ============================================================

app.get(
  "/api/test/uploads",
  (req, res) => {
    res.status(200).json({
      success: true,

      uploadsUrl:
        `http://localhost:${PORT}/uploads/products/`,
    });
  }
);

// ============================================================
// 404 HANDLER
// ============================================================

app.use(
  (req, res) => {
    res.status(404).json({
      success: false,

      message:
        "API route not found.",

      path:
        req.originalUrl,

      method:
        req.method,
    });
  }
);

// ============================================================
// GLOBAL ERROR HANDLER
// ============================================================

app.use(
  (
    err,
    req,
    res,
    next
  ) => {
    console.error(
      "========================================"
    );

    console.error(
      "SERVER ERROR:"
    );

    console.error(
      err
    );

    console.error(
      "========================================"
    );

    // --------------------------------------------------------
    // JSON PARSE ERROR
    // --------------------------------------------------------

    if (
      err instanceof
      SyntaxError &&
      err.status === 400 &&
      err.body
    ) {
      return res.status(400).json({
        success: false,

        message:
          "Invalid JSON in request.",
      });
    }

    // --------------------------------------------------------
    // GENERAL ERROR
    // --------------------------------------------------------

    return res.status(
      err.status || 500
    ).json({
      success: false,

      message:
        err.message ||
        "Internal server error.",
    });
  }
);

// ============================================================
// MONGODB CONNECTION
// ============================================================

if (!process.env.MONGO_URI) {
  console.error(
    "========================================"
  );

  console.error(
    "MONGO_URI is missing from .env"
  );

  console.error(
    "========================================"
  );

  process.exit(1);
}

// ============================================================
// CONNECT DATABASE
// ============================================================

mongoose
  .connect(
    process.env.MONGO_URI
  )
  .then(() => {
    console.log(
      "========================================"
    );

    console.log(
      "MongoDB connected successfully."
    );

    console.log(
      "========================================"
    );

    // --------------------------------------------------------
    // START SERVER
    // --------------------------------------------------------

    app.listen(
      PORT,
      () => {
        console.log(
          "========================================"
        );

        console.log(
          `Backend running on http://localhost:${PORT}`
        );

        console.log(
          "========================================"
        );

        console.log(
          "Users:     /api/users"
        );

        console.log(
          "Farmers:   /api/farmers"
        );

        console.log(
          "Products:  /api/products"
        );

        console.log(
          "Admin:     /api/admin"
        );

        console.log(
          "Dashboard: /api/dashboard"
        );

        console.log(
          "Reports:   /api/reports"
        );

        console.log(
          "Orders:    /api/orders"
        );

        console.log(
          "Chatbot:   /api/chat"
        );

        console.log(
          "Uploads:   /uploads"
        );

        console.log(
          "========================================"
        );
      }
    );
  })
  .catch(
    (error) => {
      console.error(
        "========================================"
      );

      console.error(
        "MongoDB connection failed:"
      );

      console.error(
        error
      );

      console.error(
        "========================================"
      );

      process.exit(1);
    }
  );