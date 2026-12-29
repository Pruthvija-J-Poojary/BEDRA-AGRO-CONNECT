const express = require("express");
const mongoose = require("mongoose");

const User = require("../models/User");
const Farmer = require("../models/Farmer");
const Product = require("../models/Product");
const Order = require("../models/Order");

const router = express.Router();

// =====================================================
// BEDRA FARM HUB - ADMIN ROUTES
// BASE URL: /api/admin
// =====================================================

// =====================================================
// 1. GET ALL REGISTERED CUSTOMERS
// GET /api/admin/users
// =====================================================

router.get("/users", async (req, res) => {
  try {
    const users = await User.find()
      .select("-password")
      .sort({
        createdAt: -1,
      });

    return res.status(200).json({
      success: true,
      count: users.length,
      users,
    });
  } catch (error) {
    console.error(
      "Admin users error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Unable to fetch users.",
    });
  }
});

// =====================================================
// 2. GET ALL FARMERS
// GET /api/admin/farmers
// =====================================================

router.get("/farmers", async (req, res) => {
  try {
    const farmers = await Farmer.find()
      .select("-password")
      .sort({
        createdAt: -1,
      });

    return res.status(200).json({
      success: true,
      count: farmers.length,
      farmers,
    });
  } catch (error) {
    console.error(
      "Admin farmers error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Unable to fetch farmers.",
    });
  }
});

// =====================================================
// 3. GET ALL PRODUCTS
// GET /api/admin/products
// =====================================================

router.get("/products", async (req, res) => {
  try {
    const products = await Product.find()
      .sort({
        createdAt: -1,
      });

    return res.status(200).json({
      success: true,
      count: products.length,
      products,
    });
  } catch (error) {
    console.error(
      "Admin products error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Unable to fetch products.",
    });
  }
});

// =====================================================
// 4. APPROVE PRODUCT
// PATCH /api/admin/products/:id/approve
// =====================================================

router.patch(
  "/products/:id/approve",
  async (req, res) => {
    try {
      const { id } = req.params;

      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({
          success: false,
          message: "Invalid product ID.",
        });
      }

      const product =
        await Product.findByIdAndUpdate(
          id,
          {
            approvalStatus: "approved",
            rejectionReason: "",
            approvedAt: new Date(),
          },
          {
            new: true,
            runValidators: true,
          }
        );

      if (!product) {
        return res.status(404).json({
          success: false,
          message: "Product not found.",
        });
      }

      return res.status(200).json({
        success: true,
        message: "Product approved successfully.",
        product,
      });
    } catch (error) {
      console.error(
        "Approve product error:",
        error
      );

      return res.status(500).json({
        success: false,
        message: "Unable to approve product.",
      });
    }
  }
);

// =====================================================
// 5. REJECT PRODUCT
// PATCH /api/admin/products/:id/reject
// =====================================================

router.patch(
  "/products/:id/reject",
  async (req, res) => {
    try {
      const { id } = req.params;
      const { rejectionReason } = req.body;

      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({
          success: false,
          message: "Invalid product ID.",
        });
      }

      const product =
        await Product.findByIdAndUpdate(
          id,
          {
            approvalStatus: "rejected",
            rejectionReason:
              rejectionReason || "",
          },
          {
            new: true,
            runValidators: true,
          }
        );

      if (!product) {
        return res.status(404).json({
          success: false,
          message: "Product not found.",
        });
      }

      return res.status(200).json({
        success: true,
        message: "Product rejected successfully.",
        product,
      });
    } catch (error) {
      console.error(
        "Reject product error:",
        error
      );

      return res.status(500).json({
        success: false,
        message: "Unable to reject product.",
      });
    }
  }
);

// =====================================================
// 6. DELETE PRODUCT
// DELETE /api/admin/products/:id
// =====================================================

router.delete(
  "/products/:id",
  async (req, res) => {
    try {
      const { id } = req.params;

      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({
          success: false,
          message: "Invalid product ID.",
        });
      }

      const product =
        await Product.findByIdAndDelete(id);

      if (!product) {
        return res.status(404).json({
          success: false,
          message: "Product not found.",
        });
      }

      return res.status(200).json({
        success: true,
        message: "Product deleted successfully.",
      });
    } catch (error) {
      console.error(
        "Delete product error:",
        error
      );

      return res.status(500).json({
        success: false,
        message: "Unable to delete product.",
      });
    }
  }
);

// =====================================================
// 7. GET ALL ORDERS
// GET /api/admin/orders
// =====================================================

router.get("/orders", async (req, res) => {
  try {
    const orders = await Order.find()
      .sort({
        createdAt: -1,
      });

    return res.status(200).json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (error) {
    console.error(
      "Admin orders error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Unable to fetch orders.",
    });
  }
});

// =====================================================
// 8. GET ONE ORDER
// GET /api/admin/orders/:id
// =====================================================

router.get(
  "/orders/:id",
  async (req, res) => {
    try {
      const { id } = req.params;

      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({
          success: false,
          message: "Invalid order ID.",
        });
      }

      const order =
        await Order.findById(id);

      if (!order) {
        return res.status(404).json({
          success: false,
          message: "Order not found.",
        });
      }

      return res.status(200).json({
        success: true,
        order,
      });
    } catch (error) {
      console.error(
        "Get single order error:",
        error
      );

      return res.status(500).json({
        success: false,
        message: "Unable to fetch order.",
      });
    }
  }
);

// =====================================================
// 9. UPDATE ORDER STATUS
// PATCH /api/admin/orders/:id/status
// =====================================================

router.patch(
  "/orders/:id/status",
  async (req, res) => {
    try {
      const { id } = req.params;
      const { status } = req.body;

      const allowedStatuses = [
        "Pending",
        "Confirmed",
        "Processing",
        "Shipped",
        "Delivered",
        "Cancelled",
      ];

      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({
          success: false,
          message: "Invalid order ID.",
        });
      }

      if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid order status.",
        });
      }

      const order =
        await Order.findByIdAndUpdate(
          id,
          {
            status,
          },
          {
            new: true,
            runValidators: true,
          }
        );

      if (!order) {
        return res.status(404).json({
          success: false,
          message: "Order not found.",
        });
      }

      return res.status(200).json({
        success: true,
        message:
          "Order status updated successfully.",
        order,
      });
    } catch (error) {
      console.error(
        "Update order status error:",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          "Unable to update order status.",
      });
    }
  }
);

// =====================================================
// 10. ADMIN DASHBOARD STATISTICS
// GET /api/admin/stats
// =====================================================

router.get("/stats", async (req, res) => {
  try {
    const [
      totalUsers,
      totalFarmers,
      totalProducts,
      totalOrders,
      approvedProducts,
      pendingProducts,
      rejectedProducts,
    ] = await Promise.all([
      User.countDocuments(),

      Farmer.countDocuments(),

      Product.countDocuments(),

      Order.countDocuments(),

      Product.countDocuments({
        approvalStatus: "approved",
      }),

      Product.countDocuments({
        approvalStatus: "pending",
      }),

      Product.countDocuments({
        approvalStatus: "rejected",
      }),
    ]);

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
      },
    });
  } catch (error) {
    console.error(
      "Admin statistics error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Unable to fetch admin statistics.",
    });
  }
});

module.exports = router;