// ============================================================
// BEDRA FARM HUB - ADMIN DASHBOARD ROUTES
// ============================================================

const express = require("express");

const User = require("../models/User");
const Farmer = require("../models/Farmer");
const Product = require("../models/Product");
const Order = require("../models/Order");

// ============================================================
// CREATE ROUTER
// ============================================================

const router = express.Router();

// ============================================================
// ADMIN DASHBOARD
// GET /api/dashboard
// ============================================================

router.get("/", async (req, res) => {
  try {
    // --------------------------------------------------------
    // GET DASHBOARD DATA FROM MONGODB
    // --------------------------------------------------------

    const [
      totalUsers,
      totalFarmers,
      totalProducts,
      totalOrders,

      approvedProducts,
      pendingProducts,
      rejectedProducts,

      pendingOrders,
      completedOrders,

      recentOrders,
    ] = await Promise.all([
      // ------------------------------------------------------
      // USERS
      // ------------------------------------------------------

      User.countDocuments(),

      // ------------------------------------------------------
      // FARMERS
      // ------------------------------------------------------

      Farmer.countDocuments(),

      // ------------------------------------------------------
      // PRODUCTS
      // ------------------------------------------------------

      Product.countDocuments(),

      // ------------------------------------------------------
      // ORDERS
      // ------------------------------------------------------

      Order.countDocuments(),

      // ------------------------------------------------------
      // APPROVED PRODUCTS
      // ------------------------------------------------------

      Product.countDocuments({
        approvalStatus: "approved",
      }),

      // ------------------------------------------------------
      // PENDING PRODUCTS
      // ------------------------------------------------------

      Product.countDocuments({
        approvalStatus: "pending",
      }),

      // ------------------------------------------------------
      // REJECTED PRODUCTS
      // ------------------------------------------------------

      Product.countDocuments({
        approvalStatus: "rejected",
      }),

      // ------------------------------------------------------
      // PENDING ORDERS
      // ------------------------------------------------------

      Order.countDocuments({
        $or: [
          {
            status: "pending",
          },
          {
            status: "Pending",
          },
        ],
      }),

      // ------------------------------------------------------
      // COMPLETED ORDERS
      // ------------------------------------------------------

      Order.countDocuments({
        $or: [
          {
            status: "completed",
          },
          {
            status: "Completed",
          },
        ],
      }),

      // ------------------------------------------------------
      // RECENT ORDERS
      // ------------------------------------------------------

      Order.find()
        .sort({
          createdAt: -1,
        })
        .limit(5)
        .lean(),
    ]);

    // ========================================================
    // SEND DASHBOARD RESPONSE
    // ========================================================

    return res.status(200).json({
      success: true,

      stats: {
        totalUsers,
        totalFarmers,
        totalProducts,
        totalOrders,

        approvedProducts,
        pendingProducts,
        rejectedProducts,

        pendingOrders,
        completedOrders,
      },

      recentOrders,
    });
  } catch (error) {
    console.error("DASHBOARD ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load dashboard data.",
    });
  }
});

// ============================================================
// EXPORT ROUTER
// ============================================================

module.exports = router;