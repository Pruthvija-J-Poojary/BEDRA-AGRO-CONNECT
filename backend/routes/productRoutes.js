const express = require("express");
const mongoose = require("mongoose");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const Product = require("../models/Product");

const router = express.Router();

// ============================================================
// UPLOAD DIRECTORY
// ============================================================

const uploadDir = path.join(
  __dirname,
  "..",
  "uploads",
  "products"
);

// Create directory automatically
fs.mkdirSync(uploadDir, {
  recursive: true,
});

// ============================================================
// MULTER STORAGE
// ============================================================

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },

  filename: (req, file, cb) => {
    const extension = path
      .extname(file.originalname)
      .toLowerCase();

    const originalName = path
      .basename(
        file.originalname,
        extension
      )
      .replace(
        /[^a-zA-Z0-9_-]/g,
        "-"
      )
      .toLowerCase();

    const fileName =
      Date.now() +
      "-" +
      (originalName ||
        "product") +
      extension;

    cb(null, fileName);
  },
});

// ============================================================
// MULTER CONFIGURATION
// ============================================================

const upload = multer({
  storage,

  limits: {
    fileSize:
      5 * 1024 * 1024,
  },

  fileFilter: (
    req,
    file,
    cb
  ) => {
    if (
      file.mimetype &&
      file.mimetype.startsWith(
        "image/"
      )
    ) {
      cb(null, true);
    } else {
      cb(
        new Error(
          "Only image files are allowed."
        )
      );
    }
  },
});

// ============================================================
// DELETE OLD IMAGE
// ============================================================

function deleteOldImage(
  imagePath
) {
  try {
    if (!imagePath) {
      return;
    }

    // Base64 image is stored directly
    // inside MongoDB, so there is no file
    // to delete.
    if (
      imagePath.startsWith(
        "data:image/"
      )
    ) {
      return;
    }

    if (
      !imagePath.startsWith(
        "/uploads/products/"
      )
    ) {
      return;
    }

    const fileName =
      path.basename(
        imagePath
      );

    const fullPath =
      path.join(
        uploadDir,
        fileName
      );

    if (
      fs.existsSync(fullPath)
    ) {
      fs.unlinkSync(
        fullPath
      );
    }
  } catch (error) {
    console.error(
      "Could not delete old image:",
      error.message
    );
  }
}

// ============================================================
// CREATE PRODUCT
// ============================================================

router.post(
  "/",
  async (req, res) => {
    try {
      const {
        name,
        category,
        price,
        unit,
        stock,
        icon,
        image,
        farmerName,
        farmName,
        farmerEmail,
        submissionMethod,
      } = req.body;

      // ======================================================
      // VALIDATION
      // ======================================================

      if (
        !name ||
        !String(name).trim()
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Product name is required.",
        });
      }

      if (
        !category ||
        !String(category).trim()
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Product category is required.",
        });
      }

      if (
        !farmerName ||
        !String(
          farmerName
        ).trim()
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Farmer details are required.",
        });
      }

      if (
        !farmerEmail ||
        !String(
          farmerEmail
        ).trim()
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Farmer email is required.",
        });
      }

      // ======================================================
      // NUMERIC VALUES
      // ======================================================

      const numericPrice =
        Number(price);

      const numericStock =
        Number(stock);

      if (
        !Number.isFinite(
          numericPrice
        ) ||
        numericPrice < 0
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Invalid product price.",
        });
      }

      if (
        !Number.isFinite(
          numericStock
        ) ||
        numericStock < 0
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Invalid product stock.",
        });
      }

      // ======================================================
      // IMAGE
      // ======================================================

      let productImage = "";

      if (
        typeof image ===
          "string" &&
        image.trim()
      ) {
        /*
          Farmer scanner sends:

          data:image/jpeg;base64,...

          Keep the entire Base64 string.
        */

        if (
          image.startsWith(
            "data:image/"
          )
        ) {
          productImage =
            image;
        }

        /*
          Also allow an existing URL/path
          if needed.
        */

        else if (
          image.startsWith(
            "/uploads/"
          ) ||
          image.startsWith(
            "http://"
          ) ||
          image.startsWith(
            "https://"
          )
        ) {
          productImage =
            image;
        }
      }

      // ======================================================
      // CREATE PRODUCT
      // ======================================================

      const product =
        await Product.create({
          name:
            String(
              name
            ).trim(),

          category:
            String(
              category
            ).trim(),

          price:
            numericPrice,

          unit:
            String(
              unit ||
                "kg"
            ).trim(),

          stock:
            numericStock,

          icon:
            String(
              icon ||
                "🌱"
            ).trim(),

          // ==================================================
          // IMPORTANT
          // SAVE FARMER SCANNED IMAGE
          // ==================================================

          image:
            productImage,

          submissionMethod:
            submissionMethod ===
            "scanner"
              ? "scanner"
              : "manual",

          farmerName:
            String(
              farmerName
            ).trim(),

          farmName:
            String(
              farmName ||
                ""
            ).trim(),

          farmerEmail:
            String(
              farmerEmail
            )
              .trim()
              .toLowerCase(),

          // Every farmer submission starts pending
          approvalStatus:
            "pending",

          rejectionReason:
            "",

          approvedAt:
            null,
        });

      console.log(
        "PRODUCT CREATED:",
        {
          id:
            product._id,

          name:
            product.name,

          submissionMethod:
            product.submissionMethod,

          hasImage:
            Boolean(
              product.image
            ),

          imageType:
            product.image
              ? product.image.startsWith(
                  "data:image/"
                )
                ? "BASE64"
                : "URL/PATH"
              : "NONE",
        }
      );

      return res.status(201).json({
        success: true,

        message:
          "Product submitted successfully.",

        product,
      });
    } catch (error) {
      console.error(
        "CREATE PRODUCT ERROR:",
        error
      );

      return res.status(500).json({
        success: false,

        message:
          error.message ||
          "Failed to create product.",

        error:
          error.message,
      });
    }
  }
);

// ============================================================
// GET APPROVED PRODUCTS
// ============================================================

router.get(
  "/approved",
  async (req, res) => {
    try {
      const products =
        await Product.find({
          approvalStatus:
            "approved",

          stock: {
            $gt: 0,
          },
        }).sort({
          createdAt: -1,
        });

      return res.json({
        success: true,
        products,
      });
    } catch (error) {
      console.error(
        "GET APPROVED PRODUCTS ERROR:",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          "Failed to fetch approved products.",
      });
    }
  }
);

// ============================================================
// GET FARMER PRODUCTS
// ============================================================

router.get(
  "/farmer/:email",
  async (req, res) => {
    try {
      const email =
        decodeURIComponent(
          req.params.email
        )
          .toLowerCase()
          .trim();

      const products =
        await Product.find({
          farmerEmail:
            email,
        }).sort({
          createdAt: -1,
        });

      return res.json({
        success: true,
        products,
      });
    } catch (error) {
      console.error(
        "GET FARMER PRODUCTS ERROR:",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          "Failed to fetch farmer products.",
      });
    }
  }
);

// ============================================================
// ADMIN - GET ALL PRODUCTS
// ============================================================

router.get(
  "/admin/all",
  async (req, res) => {
    try {
      const products =
        await Product.find()
          .sort({
            createdAt: -1,
          })
          .lean();

      return res.json({
        success: true,
        products,
      });
    } catch (error) {
      console.error(
        "ADMIN GET PRODUCTS ERROR:",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          "Failed to fetch products.",
      });
    }
  }
);

// ============================================================
// ADMIN - UPLOAD / REPLACE PRODUCT IMAGE
// ============================================================

router.patch(
  "/admin/:id/image",
  upload.single("image"),

  async (req, res) => {
    let newFilePath =
      req.file
        ? req.file.path
        : "";

    try {
      // ======================================================
      // CHECK PRODUCT ID
      // ======================================================

      if (
        !mongoose.Types.ObjectId.isValid(
          req.params.id
        )
      ) {
        if (
          newFilePath &&
          fs.existsSync(
            newFilePath
          )
        ) {
          fs.unlinkSync(
            newFilePath
          );
        }

        return res.status(400).json({
          success: false,
          message:
            "Invalid product ID.",
        });
      }

      // ======================================================
      // CHECK FILE
      // ======================================================

      if (!req.file) {
        return res.status(400).json({
          success: false,
          message:
            "Please select an image.",
        });
      }

      // ======================================================
      // FIND PRODUCT
      // ======================================================

      const product =
        await Product.findById(
          req.params.id
        );

      if (!product) {
        if (
          newFilePath &&
          fs.existsSync(
            newFilePath
          )
        ) {
          fs.unlinkSync(
            newFilePath
          );
        }

        return res.status(404).json({
          success: false,
          message:
            "Product not found.",
        });
      }

      // ======================================================
      // SAVE OLD IMAGE
      // ======================================================

      const oldImage =
        product.image;

      // ======================================================
      // NEW IMAGE PATH
      // ======================================================

      const newImagePath =
        `/uploads/products/${req.file.filename}`;

      product.image =
        newImagePath;

      await product.save();

      // ======================================================
      // DELETE OLD IMAGE
      // ======================================================

      deleteOldImage(
        oldImage
      );

      // ======================================================
      // RESPONSE
      // ======================================================

      return res.json({
        success: true,

        message:
          "Product image uploaded successfully.",

        product,
      });
    } catch (error) {
      console.error(
        "UPLOAD PRODUCT IMAGE ERROR:",
        error
      );

      // ======================================================
      // DELETE NEW FILE IF FAILED
      // ======================================================

      if (
        newFilePath &&
        fs.existsSync(
          newFilePath
        )
      ) {
        try {
          fs.unlinkSync(
            newFilePath
          );
        } catch (deleteError) {
          console.error(
            "Failed to delete uploaded file:",
            deleteError.message
          );
        }
      }

      return res.status(500).json({
        success: false,

        message:
          error.message ||
          "Failed to upload product image.",
      });
    }
  }
);

// ============================================================
// ADMIN - APPROVE PRODUCT
// ============================================================

router.patch(
  "/admin/:id/approve",
  async (req, res) => {
    try {
      if (
        !mongoose.Types.ObjectId.isValid(
          req.params.id
        )
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Invalid product ID.",
        });
      }

      const product =
        await Product.findByIdAndUpdate(
          req.params.id,

          {
            approvalStatus:
              "approved",

            rejectionReason:
              "",

            approvedAt:
              new Date(),
          },

          {
            returnDocument: "after",
            runValidators: true,
          }
        );

      if (!product) {
        return res.status(404).json({
          success: false,
          message:
            "Product not found.",
        });
      }

      return res.json({
        success: true,

        message:
          "Product approved successfully.",

        product,
      });
    } catch (error) {
      console.error(
        "APPROVE PRODUCT ERROR:",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          "Failed to approve product.",
      });
    }
  }
);

// ============================================================
// ADMIN - REJECT PRODUCT
// ============================================================

router.patch(
  "/admin/:id/reject",
  async (req, res) => {
    try {
      if (
        !mongoose.Types.ObjectId.isValid(
          req.params.id
        )
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Invalid product ID.",
        });
      }

      const reason =
        String(
          req.body.reason ||
            "Product rejected by admin."
        ).trim();

      const product =
        await Product.findByIdAndUpdate(
          req.params.id,

          {
            approvalStatus:
              "rejected",

            rejectionReason:
              reason,

            approvedAt:
              null,
          },

          {
            returnDocument: "after",
            runValidators: true,
          }
        );

      if (!product) {
        return res.status(404).json({
          success: false,
          message:
            "Product not found.",
        });
      }

      return res.json({
        success: true,

        message:
          "Product rejected successfully.",

        product,
      });
    } catch (error) {
      console.error(
        "REJECT PRODUCT ERROR:",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          "Failed to reject product.",
      });
    }
  }
);

// ============================================================
// ADMIN - DELETE PRODUCT
// ============================================================

router.delete(
  "/admin/:id",
  async (req, res) => {
    try {
      if (
        !mongoose.Types.ObjectId.isValid(
          req.params.id
        )
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Invalid product ID.",
        });
      }

      const product =
        await Product.findById(
          req.params.id
        );

      if (!product) {
        return res.status(404).json({
          success: false,
          message:
            "Product not found.",
        });
      }

      // Delete uploaded file.
      // Base64 image is ignored.
      deleteOldImage(
        product.image
      );

      await Product.findByIdAndDelete(
        req.params.id
      );

      return res.json({
        success: true,

        message:
          "Product deleted successfully.",
      });
    } catch (error) {
      console.error(
        "DELETE PRODUCT ERROR:",
        error
      );

      return res.status(500).json({
        success: false,

        message:
          "Failed to delete product.",
      });
    }
  }
);

// ============================================================
// GET ALL PRODUCTS
// ============================================================

router.get(
  "/all",
  async (req, res) => {
    try {
      const products =
        await Product.find()
          .sort({
            createdAt: -1,
          })
          .lean();

      return res.json({
        success: true,
        products,
      });
    } catch (error) {
      console.error(
        "GET ALL PRODUCTS ERROR:",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          "Failed to fetch products.",
      });
    }
  }
);

// ============================================================
// GET PRODUCT BY ID
// KEEP LAST
// ============================================================

router.get(
  "/:id",
  async (req, res) => {
    try {
      if (
        !mongoose.Types.ObjectId.isValid(
          req.params.id
        )
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Invalid product ID.",
        });
      }

      const product =
        await Product.findById(
          req.params.id
        );

      if (!product) {
        return res.status(404).json({
          success: false,
          message:
            "Product not found.",
        });
      }

      return res.json({
        success: true,
        product,
      });
    } catch (error) {
      console.error(
        "GET PRODUCT ERROR:",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          "Failed to fetch product.",
      });
    }
  }
);

// ============================================================
// MULTER ERROR HANDLER
// ============================================================

router.use(
  (
    error,
    req,
    res,
    next
  ) => {
    if (
      error instanceof
      multer.MulterError
    ) {
      if (
        error.code ===
        "LIMIT_FILE_SIZE"
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Image must be smaller than 5 MB.",
        });
      }

      return res.status(400).json({
        success: false,
        message:
          error.message,
      });
    }

    if (error) {
      return res.status(400).json({
        success: false,
        message:
          error.message ||
          "Image upload failed.",
      });
    }

    next();
  }
);

// ============================================================
// EXPORT
// ============================================================

module.exports = router;