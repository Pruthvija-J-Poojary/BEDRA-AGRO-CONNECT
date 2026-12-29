const express = require("express");
const mongoose = require("mongoose");

const Review = require("../models/Review");
const Order = require("../models/Order");
const Product = require("../models/Product");

const router = express.Router();

// ============================================================
// CREATE REVIEW
//
// POST /api/reviews
//
// Body:
// {
//   orderId: "...",
//   productId: "...",
//   userId: "...",
//   userEmail: "...",
//   customerName: "...",
//   rating: 5,
//   comment: "Very fresh!"
// }
// ============================================================

router.post("/", async (req, res) => {
  try {
    const {
      orderId,
      productId,
      userId,
      userEmail,
      customerName,
      rating,
      comment,
    } = req.body;

    // ========================================================
    // BASIC VALIDATION
    // ========================================================

    if (!orderId) {
      return res.status(400).json({
        success: false,
        message: "Order ID is required.",
      });
    }

    if (!productId) {
      return res.status(400).json({
        success: false,
        message: "Product ID is required.",
      });
    }

    if (!userEmail || !String(userEmail).trim()) {
      return res.status(400).json({
        success: false,
        message: "User email is required.",
      });
    }

    if (!customerName || !String(customerName).trim()) {
      return res.status(400).json({
        success: false,
        message: "Customer name is required.",
      });
    }

    // ========================================================
    // VALIDATE OBJECT IDS
    // ========================================================

    if (!mongoose.Types.ObjectId.isValid(orderId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID.",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID.",
      });
    }

    // ========================================================
    // VALIDATE RATING
    // ========================================================

    const numericRating = Number(rating);

    if (
      !Number.isInteger(numericRating) ||
      numericRating < 1 ||
      numericRating > 5
    ) {
      return res.status(400).json({
        success: false,
        message: "Rating must be between 1 and 5.",
      });
    }

    // ========================================================
    // FIND ORDER
    // ========================================================

    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    // ========================================================
    // VERIFY CUSTOMER OWNS THE ORDER
    // ========================================================

    const normalizedEmail = String(userEmail)
      .trim()
      .toLowerCase();

    const orderEmail = String(order.userEmail || "")
      .trim()
      .toLowerCase();

    if (orderEmail !== normalizedEmail) {
      return res.status(403).json({
        success: false,
        message:
          "You can only review products from your own orders.",
      });
    }

    // ========================================================
    // ONLY DELIVERED ORDERS CAN BE REVIEWED
    // ========================================================

    const orderStatus = String(order.status || "")
      .trim()
      .toLowerCase();

    if (orderStatus !== "delivered") {
      return res.status(400).json({
        success: false,
        message:
          "You can review the product only after the order is delivered.",
      });
    }

    // ========================================================
    // VERIFY PRODUCT WAS PART OF THIS ORDER
    // ========================================================

    const orderedItems = Array.isArray(order.items)
      ? order.items
      : [];

    const orderedItem = orderedItems.find((item) => {
      const itemProductId =
        item?.productId?._id ||
        item?.productId?.id ||
        item?.productId;

      return String(itemProductId) === String(productId);
    });

    if (!orderedItem) {
      return res.status(400).json({
        success: false,
        message:
          "This product was not part of the selected order.",
      });
    }

    // ========================================================
    // VERIFY PRODUCT STILL EXISTS
    // ========================================================

    const product = await Product.findById(productId);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product no longer exists.",
      });
    }

    // ========================================================
    // CHECK EXISTING REVIEW
    // ========================================================

    const existingReview = await Review.findOne({
      orderId: order._id,
      productId: product._id,
      userEmail: normalizedEmail,
    });

    if (existingReview) {
      return res.status(409).json({
        success: false,
        message:
          "You have already reviewed this product for this order.",
        review: existingReview,
      });
    }

    // ========================================================
    // CREATE REVIEW
    // ========================================================

    const review = new Review({
      orderId: order._id,

      productId: product._id,

      userId:
        userId &&
        mongoose.Types.ObjectId.isValid(userId)
          ? userId
          : null,

      userEmail: normalizedEmail,

      customerName: String(customerName).trim(),

      rating: numericRating,

      comment: comment
        ? String(comment).trim()
        : "",
    });

    const savedReview = await review.save();

    // ========================================================
    // SUCCESS
    // ========================================================

    return res.status(201).json({
      success: true,

      message:
        "Thank you! Your review has been submitted.",

      review: savedReview,
    });
  } catch (error) {
    console.error("Create review error:", error);

    // ========================================================
    // DUPLICATE REVIEW
    // ========================================================

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message:
          "You have already reviewed this product for this order.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to submit review.",
      error: error.message,
    });
  }
});

// ============================================================
// GET REVIEWS FOR PRODUCT
//
// GET /api/reviews/product/:productId
//
// Used by:
// - Ecommerce product details
// - Product review display
// ============================================================

router.get("/product/:productId", async (req, res) => {
  try {
    const { productId } = req.params;

    // ========================================================
    // VALIDATE PRODUCT ID
    // ========================================================

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID.",
      });
    }

    // ========================================================
    // GET REVIEWS
    // ========================================================

    const reviews = await Review.find({
      productId,
    })
      .sort({
        createdAt: -1,
      })
      .lean();

    // ========================================================
    // CALCULATE REVIEW SUMMARY
    // ========================================================

    const reviewCount = reviews.length;

    const averageRating =
      reviewCount > 0
        ? Number(
            (
              reviews.reduce(
                (sum, review) =>
                  sum + Number(review.rating || 0),
                0
              ) / reviewCount
            ).toFixed(1)
          )
        : 0;

    // ========================================================
    // RESPONSE
    // ========================================================

    return res.status(200).json({
      success: true,
      reviews,
      reviewCount,
      averageRating,
    });
  } catch (error) {
    console.error("Get product reviews error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch product reviews.",
      error: error.message,
    });
  }
});

// ============================================================
// GET CUSTOMER REVIEWS
//
// GET /api/reviews/user/:email
//
// Used by:
// UserProfile.jsx
// ============================================================

router.get("/user/:email", async (req, res) => {
  try {
    const email = decodeURIComponent(
      req.params.email || ""
    )
      .trim()
      .toLowerCase();

    // ========================================================
    // VALIDATE EMAIL
    // ========================================================

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "User email is required.",
      });
    }

    // ========================================================
    // GET USER REVIEWS
    // ========================================================

    const reviews = await Review.find({
      userEmail: email,
    })
      .sort({
        createdAt: -1,
      })
      .lean();

    // ========================================================
    // RESPONSE
    // ========================================================

    return res.status(200).json({
      success: true,
      reviews,
    });
  } catch (error) {
    console.error("Get user reviews error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch customer reviews.",
      error: error.message,
    });
  }
});

// ============================================================
// GET FARMER REVIEWS
//
// GET /api/reviews/farmer/:email
//
// IMPORTANT:
//
// This returns reviews written by customers for products
// belonging to the specified farmer.
//
// Used by:
// FarmerOrders.jsx
//
// Example:
// GET /api/reviews/farmer/ramesh@gmail.com
// ============================================================

router.get("/farmer/:email", async (req, res) => {
  try {
    // ========================================================
    // NORMALIZE FARMER EMAIL
    // ========================================================

    const farmerEmail = decodeURIComponent(
      req.params.email || ""
    )
      .trim()
      .toLowerCase();

    // ========================================================
    // VALIDATE EMAIL
    // ========================================================

    if (!farmerEmail) {
      return res.status(400).json({
        success: false,
        message: "Farmer email is required.",
      });
    }

    // ========================================================
    // FIND ALL PRODUCTS BELONGING TO THIS FARMER
    // ========================================================

    const products = await Product.find({
      farmerEmail,
    })
      .select("_id name")
      .lean();

    // ========================================================
    // GET PRODUCT IDS
    // ========================================================

    const productIds = products.map(
      (product) => product._id
    );

    // ========================================================
    // IF FARMER HAS NO PRODUCTS
    // ========================================================

    if (productIds.length === 0) {
      return res.status(200).json({
        success: true,
        reviews: [],
        reviewCount: 0,
        averageRating: 0,
      });
    }

    // ========================================================
    // FIND REVIEWS FOR FARMER'S PRODUCTS
    // ========================================================

    const reviews = await Review.find({
      productId: {
        $in: productIds,
      },
    })
      .sort({
        createdAt: -1,
      })
      .lean();

    // ========================================================
    // CREATE PRODUCT NAME LOOKUP
    // ========================================================

    const productMap = {};

    products.forEach((product) => {
      productMap[String(product._id)] =
        product.name;
    });

    // ========================================================
    // ADD PRODUCT NAME TO EACH REVIEW
    // ========================================================

    const formattedReviews = reviews.map(
      (review) => ({
        ...review,

        productName:
          productMap[
            String(review.productId)
          ] || "Product",
      })
    );

    // ========================================================
    // REVIEW COUNT
    // ========================================================

    const reviewCount =
      formattedReviews.length;

    // ========================================================
    // CALCULATE AVERAGE RATING
    // ========================================================

    const averageRating =
      reviewCount > 0
        ? Number(
            (
              formattedReviews.reduce(
                (total, review) =>
                  total +
                  Number(review.rating || 0),
                0
              ) / reviewCount
            ).toFixed(1)
          )
        : 0;

    // ========================================================
    // RESPONSE
    // ========================================================

    return res.status(200).json({
      success: true,

      reviews: formattedReviews,

      reviewCount,

      averageRating,
    });
  } catch (error) {
    console.error(
      "Get farmer reviews error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to fetch farmer reviews.",
      error: error.message,
    });
  }
});

// ============================================================
// DELETE REVIEW
//
// DELETE /api/reviews/:id
// ============================================================

router.delete("/:id", async (req, res) => {
  try {
    // ========================================================
    // VALIDATE REVIEW ID
    // ========================================================

    if (
      !mongoose.Types.ObjectId.isValid(
        req.params.id
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid review ID.",
      });
    }

    // ========================================================
    // DELETE REVIEW
    // ========================================================

    const review =
      await Review.findByIdAndDelete(
        req.params.id
      );

    // ========================================================
    // REVIEW NOT FOUND
    // ========================================================

    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Review not found.",
      });
    }

    // ========================================================
    // SUCCESS
    // ========================================================

    return res.status(200).json({
      success: true,
      message: "Review deleted successfully.",
    });
  } catch (error) {
    console.error(
      "Delete review error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to delete review.",
      error: error.message,
    });
  }
});

// ============================================================
// EXPORT ROUTER
// ============================================================

module.exports = router;