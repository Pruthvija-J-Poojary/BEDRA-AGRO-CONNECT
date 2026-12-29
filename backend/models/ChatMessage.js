const mongoose = require("mongoose");

const chatMessageSchema = new mongoose.Schema(
  {
    // ============================================================
    // CONVERSATION
    // ============================================================

    conversationId: {
      type: String,
      required: true,
      index: true,
      trim: true,
    },

    // ============================================================
    // SENDER
    // ============================================================

    senderId: {
      type: String,
      required: true,
      trim: true,
    },

    senderName: {
      type: String,
      required: true,
      trim: true,
    },

    senderRole: {
      type: String,
      enum: ["user", "admin"],
      required: true,
    },

    // ============================================================
    // CUSTOMER INFORMATION
    // ============================================================

    customerEmail: {
      type: String,
      lowercase: true,
      trim: true,
      default: "",
    },

    // ============================================================
    // ADMIN INFORMATION
    // ============================================================

    adminEmail: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },

    // ============================================================
    // MESSAGE
    // ============================================================

    message: {
      type: String,
      required: true,
      trim: true,
    },

    // ============================================================
    // READ STATUS
    // ============================================================

    read: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model(
  "ChatMessage",
  chatMessageSchema
);