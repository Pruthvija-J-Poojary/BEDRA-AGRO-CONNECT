const mongoose = require("mongoose");

// =====================================================
// FARMER SCHEMA
// =====================================================

const farmerSchema = new mongoose.Schema(
  {
    // ===================================================
    // BASIC FARMER INFORMATION
    // ===================================================

    fullName: {
      type: String,
      required: true,
      trim: true,
    },

    farmName: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    phone: {
      type: String,
      required: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
    },

    // ===================================================
    // FARM INFORMATION
    // ===================================================

    farmType: {
      type: String,
      default: "",
      trim: true,
    },

    // ===================================================
    // FARM ADDRESS
    // ===================================================

    address: {
      type: String,
      default: "",
      trim: true,
    },

    village: {
      type: String,
      default: "",
      trim: true,
    },

    district: {
      type: String,
      default: "",
      trim: true,
    },

    state: {
      type: String,
      default: "",
      trim: true,
    },

    pincode: {
      type: String,
      default: "",
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// =====================================================
// EXPORT
// =====================================================

module.exports = mongoose.model("Farmer", farmerSchema);