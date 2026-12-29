// Import Mongoose.
// Mongoose is used to create schemas and models
// and to communicate with MongoDB.
const mongoose = require("mongoose");


// ============================================================
// PRODUCT SCHEMA
// ============================================================

// Create a new Mongoose schema for the Product collection.
// A schema defines the structure and rules of product data.
const productSchema = new mongoose.Schema(

  // Start defining all fields of the Product document.
  {
    // ==========================================================
    // PRODUCT DETAILS
    // ==========================================================


    // ----------------------------------------------------------
    // PRODUCT NAME
    // ----------------------------------------------------------

    // "name" stores the name of the product.
    name: {

      // The product name must be stored as text.
      type: String,

      // Product name is compulsory.
      // If it is missing, MongoDB validation will show this message.
      required: [
        true,
        "Product name is required"
      ],

      // trim removes unnecessary spaces
      // from the beginning and end of the product name.
      trim: true,
    },


    // ----------------------------------------------------------
    // PRODUCT CATEGORY
    // ----------------------------------------------------------

    // "category" stores the category of the product.
    // Example: Vegetables, Fruits, Dairy, Organic.
    category: {

      // Category is stored as text.
      type: String,

      // Category must be provided.
      required: [
        true,
        "Product category is required"
      ],

      // Remove unnecessary spaces from the category.
      trim: true,
    },


    // ----------------------------------------------------------
    // PRODUCT PRICE
    // ----------------------------------------------------------

    // "price" stores the price of the product.
    price: {

      // Price is stored as a number.
      type: Number,

      // Price is compulsory.
      required: [
        true,
        "Product price is required"
      ],

      // Price cannot be less than zero.
      // Negative prices are not allowed.
      min: [
        0,
        "Price cannot be negative"
      ],
    },


    // ----------------------------------------------------------
    // PRODUCT UNIT
    // ----------------------------------------------------------

    // "unit" stores the measurement unit of the product.
    // Example: kg, litre, piece, dozen.
    unit: {

      // Unit is stored as text.
      type: String,

      // If no unit is provided, "kg" will be used.
      default: "kg",

      // Remove unnecessary spaces.
      trim: true,
    },


    // ----------------------------------------------------------
    // PRODUCT STOCK
    // ----------------------------------------------------------

    // "stock" stores the available quantity of the product.
    stock: {

      // Stock is stored as a number.
      type: Number,

      // Stock quantity is compulsory.
      required: [
        true,
        "Product stock is required"
      ],

      // Stock cannot be negative.
      min: [
        0,
        "Stock cannot be negative"
      ],

      // If stock is not provided, the default value is zero.
      default: 0,
    },


    // ==========================================================
    // PRODUCT ICON
    // ==========================================================

    // "icon" stores an emoji/icon representing the product.
    // Example: 🌱, 🍅, 🍎.
    icon: {

      // Icon is stored as text.
      type: String,

      // Default product icon is 🌱.
      default: "🌱",

      // Remove unnecessary spaces.
      trim: true,
    },


    // ==========================================================
    // PRODUCT IMAGE
    // ==========================================================

    /*
      The "image" field stores the product image.

      It supports two types of image values:

      1. Farmer scanner/camera image:
         data:image/jpeg;base64,/9j/4AAQSkZJRg...

      2. Admin uploaded image:
         /uploads/products/123456-tomato.jpg

      Therefore, this field is stored as a String.
    */

    // Store the product image.
    image: {

      // Image data/path is stored as text.
      type: String,

      // If no image is available, use an empty string.
      default: "",
    },


    // ==========================================================
    // SUBMISSION METHOD
    // ==========================================================

    // "submissionMethod" tells how the product was submitted.
    //
    // manual  = Farmer entered product details manually.
    // scanner = Farmer submitted product using scanner/camera.
    submissionMethod: {

      // Submission method is stored as text.
      type: String,

      // Only the values listed below are allowed.
      enum: {

        // Allowed submission methods.
        values: [
          "manual",
          "scanner",
        ],

        // Error message displayed when another value is used.
        message:
          "Submission method must be manual or scanner",
      },

      // If no submission method is provided,
      // the default method is manual.
      default: "manual",
    },


    // ==========================================================
    // FARMER DETAILS
    // ==========================================================

    // "farmerName" stores the name of the farmer
    // who submitted the product.
    farmerName: {

      // Farmer name is stored as text.
      type: String,

      // Farmer name is compulsory.
      required: [
        true,
        "Farmer name is required"
      ],

      // Remove unnecessary spaces.
      trim: true,
    },


    // ----------------------------------------------------------
    // FARM NAME
    // ----------------------------------------------------------

    // "farmName" stores the name of the farmer's farm.
    // Example: Bedra Organic Farm.
    farmName: {

      // Farm name is stored as text.
      type: String,

      // Farm name is optional.
      // If it is not provided, an empty string is stored.
      default: "",

      // Remove unnecessary spaces.
      trim: true,
    },


    // ----------------------------------------------------------
    // FARMER EMAIL
    // ----------------------------------------------------------

    // "farmerEmail" stores the email address
    // of the farmer who submitted the product.
    farmerEmail: {

      // Email is stored as text.
      type: String,

      // Farmer email is compulsory.
      required: [
        true,
        "Farmer email is required"
      ],

      // Convert the email to lowercase.
      //
      // Example:
      // RAMESH@GMAIL.COM
      //
      // becomes:
      //
      // ramesh@gmail.com
      lowercase: true,

      // Remove unnecessary spaces.
      trim: true,
    },


    // ==========================================================
    // ADMIN APPROVAL
    // ==========================================================

    // "approvalStatus" stores the current approval state
    // of the product.
    //
    // pending  = Waiting for admin approval.
    // approved = Admin approved the product.
    // rejected = Admin rejected the product.
    approvalStatus: {

      // Approval status is stored as text.
      type: String,

      // Only specific approval statuses are allowed.
      enum: {

        // Allowed approval statuses.
        values: [
          "pending",
          "approved",
          "rejected",
        ],

        // Error message for an invalid status.
        message:
          "Invalid approval status",
      },

      // Every newly submitted product starts as pending.
      default: "pending",
    },


    // ==========================================================
    // REJECTION REASON
    // ==========================================================

    // "rejectionReason" stores the reason why
    // an administrator rejected the product.
    //
    // Example:
    // "Product image is unclear"
    rejectionReason: {

      // Rejection reason is stored as text.
      type: String,

      // If the product is not rejected,
      // this field remains empty.
      default: "",

      // Remove unnecessary spaces.
      trim: true,
    },


    // ==========================================================
    // APPROVAL DATE
    // ==========================================================

    // "approvedAt" stores the date and time
    // when the administrator approved the product.
    approvedAt: {

      // Approval date is stored as a JavaScript Date.
      type: Date,

      // Initially there is no approval date
      // because the product starts as pending.
      default: null,
    },
  },


  // ============================================================
  // SCHEMA OPTIONS
  // ============================================================

  {
    // Automatically create "createdAt" and "updatedAt" fields.
    //
    // createdAt = Date/time when the product was created.
    //
    // updatedAt = Date/time when the product was last modified.
    timestamps: true,
  }
);


// ============================================================
// EXPORT MODEL
// ============================================================

// Export the Product model.
//
// mongoose.models.Product checks whether the Product model
// has already been created.
//
// If it already exists, use the existing model.
//
// Otherwise, create a new model using:
//   Model name: Product
//   Schema: productSchema
module.exports =
  mongoose.models.Product ||
  mongoose.model(
    "Product",
    productSchema
  );