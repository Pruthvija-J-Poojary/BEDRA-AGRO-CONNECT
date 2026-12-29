const mongoose = require("mongoose");

// ============================================================
// REVIEW SCHEMA
// ============================================================

const reviewSchema = new mongoose.Schema(
  {
    // ----------------------------------------------------------
    // ORDER
    // ----------------------------------------------------------

    orderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
      required: true,
    },

    // ----------------------------------------------------------
    // PRODUCT
    // ----------------------------------------------------------

    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },

    // ----------------------------------------------------------
    // USER
    // ----------------------------------------------------------

    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    userEmail: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },

    customerName: {
      type: String,
      required: true,
      trim: true,
    },

    // ----------------------------------------------------------
    // REVIEW
    // ----------------------------------------------------------

    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },

    comment: {
      type: String,
      default: "",
      trim: true,
      maxlength: 1000,
    },
  },
  {
    timestamps: true,
  }
);

// ============================================================
// PREVENT SAME CUSTOMER REVIEWING SAME PRODUCT IN SAME ORDER
// ============================================================

reviewSchema.index(
  {
    orderId: 1,
    productId: 1,
    userEmail: 1,
  },
  {
    unique: true,
  }
);

module.exports = mongoose.model(
  "Review",
  reviewSchema
);