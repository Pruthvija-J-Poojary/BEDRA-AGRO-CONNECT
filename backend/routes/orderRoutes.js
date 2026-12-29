const express = require("express");
const mongoose = require("mongoose");
const crypto = require("crypto");

const Order = require("../models/Order");
const Product = require("../models/Product");

const router = express.Router();

// ============================================================
// GENERATE UNIQUE ORDER ID
// ============================================================

function generateOrderId() {
  const now = new Date();

  const datePart = now
    .toISOString()
    .slice(0, 10)
    .replace(/-/g, "");

  const timePart = now
    .toTimeString()
    .slice(0, 8)
    .replace(/:/g, "");

  const randomPart = crypto
    .randomBytes(3)
    .toString("hex")
    .toUpperCase();

  return `BFH-${datePart}-${timePart}-${randomPart}`;
}

// ============================================================
// CHECK MONGODB OBJECT ID
// ============================================================

function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

// ============================================================
// POST /api/orders
// CREATE NEW ORDER
// ============================================================

router.post("/", async (req, res) => {
  let updatedProducts = [];

  try {
    // ========================================================
    // READ REQUEST DATA
    // ========================================================

    const {
      userId,
      userEmail,
      customerName,
      customerPhone,
      items,
      deliveryAddress,
    } = req.body;

    // ========================================================
    // BASIC VALIDATION
    // ========================================================

    if (!userEmail) {
      return res.status(400).json({
        success: false,
        message: "User email is required.",
      });
    }

    if (!customerName) {
      return res.status(400).json({
        success: false,
        message: "Customer name is required.",
      });
    }

    if (!customerPhone) {
      return res.status(400).json({
        success: false,
        message: "Customer phone is required.",
      });
    }

    if (!deliveryAddress) {
      return res.status(400).json({
        success: false,
        message: "Delivery address is required.",
      });
    }

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Order must contain at least one item.",
      });
    }

    // ========================================================
    // NORMALIZE USER ID
    // ========================================================

    let validUserId = null;

    if (userId && isValidObjectId(userId)) {
      validUserId = new mongoose.Types.ObjectId(userId);
    }

    // ========================================================
    // NORMALIZE EMAIL
    // ========================================================

    const normalizedEmail = String(userEmail)
      .trim()
      .toLowerCase();

    // ========================================================
    // PREPARE ORDER ITEMS
    // ========================================================

    const finalItems = [];

    let totalAmount = 0;

    // ========================================================
    // PROCESS EACH PRODUCT
    // ========================================================

    for (const item of items) {
      // ------------------------------------------------------
      // PRODUCT ID
      // ------------------------------------------------------

      const productId =
        item.productId ||
        item._id ||
        item.id;

      if (!productId) {
        throw new Error(
          "Product ID is missing from an order item."
        );
      }

      if (!isValidObjectId(productId)) {
        throw new Error(
          `Invalid product ID: ${productId}`
        );
      }

      // ------------------------------------------------------
      // QUANTITY
      // ------------------------------------------------------

      const quantity = Number(
        item.quantity || 0
      );

      if (!Number.isInteger(quantity) || quantity <= 0) {
        throw new Error(
          `Invalid quantity for product ${productId}.`
        );
      }

      // ------------------------------------------------------
      // FIND PRODUCT
      // ------------------------------------------------------

      const product =
        await Product.findById(productId);

      if (!product) {
        throw new Error(
          `Product ${productId} was not found.`
        );
      }

      // ------------------------------------------------------
      // PRODUCT MUST BE APPROVED
      // ------------------------------------------------------

      if (
        String(product.approvalStatus).toLowerCase() !==
        "approved"
      ) {
        throw new Error(
          `${product.name} is not approved for purchase.`
        );
      }

      // ------------------------------------------------------
      // CHECK STOCK
      // ------------------------------------------------------

      const currentStock = Number(
        product.stock || 0
      );

      if (currentStock < quantity) {
        throw new Error(
          `Only ${currentStock} ${product.unit || "units"} of ${product.name} are available.`
        );
      }

      // ------------------------------------------------------
      // PRICE
      // ------------------------------------------------------

      const price = Number(
        product.price || 0
      );

      if (price < 0) {
        throw new Error(
          `Invalid price for ${product.name}.`
        );
      }

      // ------------------------------------------------------
      // ITEM TOTAL
      // ------------------------------------------------------

      const itemTotal =
        price * quantity;

      totalAmount += itemTotal;

      // ------------------------------------------------------
      // SAVE FINAL ITEM
      // ------------------------------------------------------

      finalItems.push({
        productId: product._id,

        name:
          product.name ||
          item.name ||
          "Product",

        category:
          product.category ||
          item.category ||
          "",

        price,

        quantity,

        unit:
          product.unit ||
          item.unit ||
          "kg",

        farmerName:
          product.farmerName ||
          item.farmerName ||
          "",

        farmerEmail:
          product.farmerEmail ||
          item.farmerEmail ||
          "",

        farmName:
          product.farmName ||
          item.farmName ||
          "",

        image:
          product.image ||
          item.image ||
          "",
      });

      // ------------------------------------------------------
      // REDUCE STOCK
      //
      // We use a conditional update so stock cannot become
      // negative if another order arrives at the same time.
      // ------------------------------------------------------

      const updatedProduct =
        await Product.findOneAndUpdate(
          {
            _id: product._id,

            stock: {
              $gte: quantity,
            },
          },

          {
            $inc: {
              stock: -quantity,
            },
          },

          {
            returnDocument: "after",
          }
        );

      if (!updatedProduct) {
        throw new Error(
          `Stock changed while ordering ${product.name}. Please try again.`
        );
      }

      // ------------------------------------------------------
      // REMEMBER UPDATED PRODUCT FOR ROLLBACK
      // ------------------------------------------------------

      updatedProducts.push({
        productId: product._id,
        quantity,
      });
    }

    // ========================================================
    // ROUND TOTAL
    // ========================================================

    totalAmount = Number(
      totalAmount.toFixed(2)
    );

    // ========================================================
    // GENERATE ORDER ID
    // ========================================================
    //
    // IMPORTANT:
    // The old code did not provide orderId.
    //
    // Because orderId is unique and required,
    // MongoDB received:
    //
    // orderId: null
    //
    // which caused:
    //
    // E11000 duplicate key error
    //
    // Now every order receives a real unique ID.
    // ========================================================

    let savedOrder = null;

    // ========================================================
    // SAVE ORDER
    // ========================================================

    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const newOrder = new Order({
          orderId: generateOrderId(),

          userId: validUserId,

          userEmail: normalizedEmail,

          customerName:
            String(customerName).trim(),

          customerPhone:
            String(customerPhone).trim(),

          items: finalItems,

          totalAmount,

          status: "pending",

          paymentStatus: "pending",

          deliveryAddress:
            String(deliveryAddress).trim(),
        });

        savedOrder =
          await newOrder.save();

        break;
      } catch (saveError) {
        // ----------------------------------------------------
        // If generated orderId somehow collides,
        // generate another one and retry.
        // ----------------------------------------------------

        if (
          saveError.code === 11000 &&
          saveError.keyPattern?.orderId &&
          attempt < 2
        ) {
          continue;
        }

        throw saveError;
      }
    }

    // ========================================================
    // SAFETY CHECK
    // ========================================================

    if (!savedOrder) {
      throw new Error(
        "Unable to save order."
      );
    }

    // ========================================================
    // SUCCESS RESPONSE
    // ========================================================

    return res.status(201).json({
      success: true,

      message:
        "Order placed successfully.",

      order: savedOrder,
    });
  } catch (error) {
    console.error(
      "CREATE ORDER ERROR:",
      error
    );

    // ========================================================
    // ROLLBACK STOCK
    // ========================================================
    //
    // If order creation fails after stock was reduced,
    // restore the stock.
    // ========================================================

    if (
      Array.isArray(updatedProducts) &&
      updatedProducts.length > 0
    ) {
      try {
        for (const item of updatedProducts) {
          await Product.findByIdAndUpdate(
            item.productId,

            {
              $inc: {
                stock: item.quantity,
              },
            },

            {
              returnDocument: "after",
            }
          );
        }

        console.log(
          "Stock successfully restored after order failure."
        );
      } catch (rollbackError) {
        console.error(
          "STOCK ROLLBACK ERROR:",
          rollbackError
        );
      }
    }

    // ========================================================
    // DUPLICATE KEY ERROR
    // ========================================================

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,

        message:
          "A duplicate order ID was generated. Please try placing the order again.",
      });
    }

    // ========================================================
    // NORMAL ERROR
    // ========================================================

    return res.status(500).json({
      success: false,

      message:
        error.message ||
        "Unable to create order.",
    });
  }
});

// ============================================================
// GET /api/orders
// GET ALL ORDERS
// ============================================================

router.get("/", async (req, res) => {
  try {
    const orders =
      await Order.find()
        .sort({
          createdAt: -1,
        })
        .lean();

    return res.status(200).json({
      success: true,
      orders,
    });
  } catch (error) {
    console.error(
      "GET ALL ORDERS ERROR:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Unable to load orders.",
    });
  }
});

// ============================================================
// GET /api/orders/customer/:email
// GET ORDERS BY CUSTOMER EMAIL
// ============================================================

router.get(
  "/customer/:email",
  async (req, res) => {
    try {
      const email = decodeURIComponent(
        req.params.email
      )
        .trim()
        .toLowerCase();

      const orders =
        await Order.find({
          userEmail: email,
        })
          .sort({
            createdAt: -1,
          })
          .lean();

      return res.status(200).json({
        success: true,
        orders,
      });
    } catch (error) {
      console.error(
        "GET CUSTOMER ORDERS ERROR:",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          "Unable to load customer orders.",
      });
    }
  }
);

// ============================================================
// GET /api/orders/user/:email
// SAME AS CUSTOMER ROUTE
// ============================================================

router.get(
  "/user/:email",
  async (req, res) => {
    try {
      const email = decodeURIComponent(
        req.params.email
      )
        .trim()
        .toLowerCase();

      const orders =
        await Order.find({
          userEmail: email,
        })
          .sort({
            createdAt: -1,
          })
          .lean();

      return res.status(200).json({
        success: true,
        orders,
      });
    } catch (error) {
      console.error(
        "GET USER ORDERS ERROR:",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          "Unable to load user orders.",
      });
    }
  }
);

// ============================================================
// GET /api/orders/farmer/:email
// GET ORDERS CONTAINING FARMER PRODUCTS
// ============================================================

router.get(
  "/farmer/:email",
  async (req, res) => {
    try {
      const farmerEmail =
        decodeURIComponent(
          req.params.email
        )
          .trim()
          .toLowerCase();

      // --------------------------------------------------------
      // Find all orders containing products belonging
      // to this farmer.
      // --------------------------------------------------------

      const orders =
        await Order.find({
          "items.farmerEmail":
            farmerEmail,
        })
          .sort({
            createdAt: -1,
          })
          .lean();

      return res.status(200).json({
        success: true,
        orders,
      });
    } catch (error) {
      console.error(
        "GET FARMER ORDERS ERROR:",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          "Unable to load farmer orders.",
      });
    }
  }
);

// ============================================================
// PATCH /api/orders/:id/status
// UPDATE ORDER STATUS
// ============================================================

router.patch(
  "/:id/status",
  async (req, res) => {
    try {
      const { id } = req.params;

      const status = String(
        req.body.status || ""
      )
        .trim()
        .toLowerCase();

      // --------------------------------------------------------
      // VALIDATE ORDER ID
      // --------------------------------------------------------

      if (!isValidObjectId(id)) {
        return res.status(400).json({
          success: false,
          message:
            "Invalid order ID.",
        });
      }

      // --------------------------------------------------------
      // VALID STATUSES
      // --------------------------------------------------------

      const allowedStatuses = [
        "pending",
        "confirmed",
        "processing",
        "shipped",
        "delivered",
        "cancelled",
      ];

      if (
        !allowedStatuses.includes(status)
      ) {
        return res.status(400).json({
          success: false,

          message:
            `Invalid status. Allowed values: ${allowedStatuses.join(
              ", "
            )}`,
        });
      }

      // --------------------------------------------------------
      // UPDATE
      // --------------------------------------------------------

      const order =
        await Order.findByIdAndUpdate(
          id,

          {
            $set: {
              status,
            },
          },

          {
            returnDocument: "after",
            runValidators: true,
          }
        );

      if (!order) {
        return res.status(404).json({
          success: false,
          message:
            "Order not found.",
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
        "UPDATE ORDER STATUS ERROR:",
        error
      );

      return res.status(500).json({
        success: false,

        message:
          error.message ||
          "Unable to update order status.",
      });
    }
  }
);

// ============================================================
// PATCH /api/orders/:id/payment
// UPDATE PAYMENT STATUS
// ============================================================

router.patch(
  "/:id/payment",
  async (req, res) => {
    try {
      const { id } = req.params;

      const paymentStatus =
        String(
          req.body.paymentStatus || ""
        )
          .trim()
          .toLowerCase();

      // --------------------------------------------------------
      // VALIDATE ORDER ID
      // --------------------------------------------------------

      if (!isValidObjectId(id)) {
        return res.status(400).json({
          success: false,
          message:
            "Invalid order ID.",
        });
      }

      // --------------------------------------------------------
      // VALID PAYMENT STATUSES
      // --------------------------------------------------------

      const allowedPaymentStatuses = [
        "pending",
        "paid",
        "failed",
        "refunded",
      ];

      if (
        !allowedPaymentStatuses.includes(
          paymentStatus
        )
      ) {
        return res.status(400).json({
          success: false,

          message:
            `Invalid payment status. Allowed values: ${allowedPaymentStatuses.join(
              ", "
            )}`,
        });
      }

      // --------------------------------------------------------
      // UPDATE
      // --------------------------------------------------------

      const order =
        await Order.findByIdAndUpdate(
          id,

          {
            $set: {
              paymentStatus,
            },
          },

          {
            returnDocument: "after",
            runValidators: true,
          }
        );

      if (!order) {
        return res.status(404).json({
          success: false,
          message:
            "Order not found.",
        });
      }

      return res.status(200).json({
        success: true,

        message:
          "Payment status updated successfully.",

        order,
      });
    } catch (error) {
      console.error(
        "UPDATE PAYMENT STATUS ERROR:",
        error
      );

      return res.status(500).json({
        success: false,

        message:
          error.message ||
          "Unable to update payment status.",
      });
    }
  }
);

// ============================================================
// DELETE /api/orders/:id
// DELETE ORDER
// ============================================================

router.delete(
  "/:id",
  async (req, res) => {
    try {
      const { id } = req.params;

      if (!isValidObjectId(id)) {
        return res.status(400).json({
          success: false,
          message:
            "Invalid order ID.",
        });
      }

      const order =
        await Order.findByIdAndDelete(
          id
        );

      if (!order) {
        return res.status(404).json({
          success: false,
          message:
            "Order not found.",
        });
      }

      return res.status(200).json({
        success: true,

        message:
          "Order deleted successfully.",

        order,
      });
    } catch (error) {
      console.error(
        "DELETE ORDER ERROR:",
        error
      );

      return res.status(500).json({
        success: false,

        message:
          error.message ||
          "Unable to delete order.",
      });
    }
  }
);

// ============================================================
// EXPORT
// ============================================================

module.exports = router;