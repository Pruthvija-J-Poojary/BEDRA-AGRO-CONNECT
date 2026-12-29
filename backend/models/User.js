const mongoose = require("mongoose");

// =====================================================
// BEDRA FARM HUB - USER MODEL
// =====================================================

const userSchema = new mongoose.Schema(
  {
    // -------------------------------------------------
    // FULL NAME
    // -------------------------------------------------

    fullName: {
      type: String,
      required: true,
      trim: true,
    },

    // -------------------------------------------------
    // EMAIL
    // -------------------------------------------------

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    // -------------------------------------------------
    // PHONE
    // -------------------------------------------------

    phone: {
      type: String,
      default: "",
      trim: true,
    },

    // -------------------------------------------------
    // DELIVERY ADDRESS
    // -------------------------------------------------

    address: {
      type: String,
      default: "",
      trim: true,
    },

    // -------------------------------------------------
    // PASSWORD
    // -------------------------------------------------

    password: {
      type: String,
      required: true,
    },

    // -------------------------------------------------
    // ROLE
    // -------------------------------------------------

    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
    },
  },
  {
    timestamps: true,
  }
);

// =====================================================
// EXPORT MODEL
// =====================================================

module.exports = mongoose.model("User", userSchema);