const mongoose = require("mongoose");

// ============================================================
// ORDER ITEM SCHEMA
// ============================================================

const orderItemSchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
    },

    category: {
      type: String,
      default: "",
      trim: true,
    },

    price: {
      type: Number,
      required: true,
      min: 0,
    },

    quantity: {
      type: Number,
      required: true,
      min: 1,
    },

    unit: {
      type: String,
      default: "kg",
      trim: true,
    },

    farmerName: {
      type: String,
      default: "",
      trim: true,
    },

    farmerEmail: {
      type: String,
      default: "",
      lowercase: true,
      trim: true,
    },

    farmName: {
      type: String,
      default: "",
      trim: true,
    },

    image: {
      type: String,
      default: "",
    },
  },
  {
    _id: false,
  }
);

// ============================================================
// ORDER SCHEMA
// ============================================================

const orderSchema = new mongoose.Schema(
  {
    // ----------------------------------------------------------
    // USER / CUSTOMER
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

    customerPhone: {
      type: String,
      required: true,
      trim: true,
    },

    // ----------------------------------------------------------
    // UNIQUE ORDER ID
    //
    // IMPORTANT:
    // Define unique index ONLY HERE.
    //
    // DO NOT add:
    // orderSchema.index({ orderId: 1 })
    //
    // because that creates the duplicate-index warning.
    // ----------------------------------------------------------

    orderId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    // ----------------------------------------------------------
    // ORDER ITEMS
    // ----------------------------------------------------------

    items: {
      type: [orderItemSchema],

      required: true,

      validate: {
        validator: function (items) {
          return Array.isArray(items) && items.length > 0;
        },

        message: "Order must contain at least one item.",
      },
    },

    // ----------------------------------------------------------
    // TOTAL
    // ----------------------------------------------------------

    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },

    // ----------------------------------------------------------
    // ORDER STATUS
    // ----------------------------------------------------------

    status: {
      type: String,

      enum: [
        "pending",
        "confirmed",
        "processing",
        "shipped",
        "delivered",
        "cancelled",
      ],

      default: "pending",
    },

    // ----------------------------------------------------------
    // PAYMENT STATUS
    // ----------------------------------------------------------

    paymentStatus: {
      type: String,

      enum: [
        "pending",
        "paid",
        "failed",
        "refunded",
      ],

      default: "pending",
    },

    // ----------------------------------------------------------
    // DELIVERY ADDRESS
    // ----------------------------------------------------------

    deliveryAddress: {
      type: String,
      required: true,
      trim: true,
    },
  },

  {
    timestamps: true,
  }
);

// ============================================================
// IMPORTANT
// ============================================================
//
// DO NOT ADD THIS:
//
// orderSchema.index({ orderId: 1 }, { unique: true });
//
// The unique:true above already creates the index.
//
// ============================================================

module.exports = mongoose.model("Order", orderSchema);