// ============================================================
// BEDRA FARM HUB - ADMIN REPORTS ROUTES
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
// GET ADMIN REPORTS
// GET /api/reports
// ============================================================

router.get("/", async (req, res) => {
  try {
    // --------------------------------------------------------
    // GET ALL COUNTS FROM MONGODB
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
    ]);

    // ========================================================
    // SEND REPORT
    // ========================================================

    return res.status(200).json({
      success: true,

      reports: {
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
    });
  } catch (error) {
    console.error("REPORTS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to generate reports.",
    });
  }
});

// ============================================================
// EXPORT ROUTER
// ============================================================

module.exports = router;