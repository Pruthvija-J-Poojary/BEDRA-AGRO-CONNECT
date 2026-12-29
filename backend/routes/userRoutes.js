const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const User = require("../models/User");

const router = express.Router();

/* ============================================================
   JWT SECRET
============================================================ */

const JWT_SECRET =
  process.env.JWT_SECRET || "bedra_farm_hub_secret";

/* ============================================================
   REGISTER USER

   POST /api/users/register
============================================================ */

router.post("/register", async (req, res) => {
  try {
    const {
      fullName,
      email,
      password,
    } = req.body;

    /* --------------------------------------------------------
       VALIDATION
    -------------------------------------------------------- */

    if (!fullName || !email || !password) {
      return res.status(400).json({
        message:
          "Full name, email and password are required.",
      });
    }

    const cleanFullName = fullName.trim();

    const cleanEmail = email
      .trim()
      .toLowerCase();

    if (cleanFullName.length < 2) {
      return res.status(400).json({
        message:
          "Full name must contain at least 2 characters.",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message:
          "Password must contain at least 6 characters.",
      });
    }

    /* --------------------------------------------------------
       CHECK DUPLICATE EMAIL
    -------------------------------------------------------- */

    const existingUser =
      await User.findOne({
        email: cleanEmail,
      });

    if (existingUser) {
      return res.status(400).json({
        message:
          "An account with this email already exists.",
      });
    }

    /* --------------------------------------------------------
       HASH PASSWORD
    -------------------------------------------------------- */

    const hashedPassword =
      await bcrypt.hash(
        password,
        10
      );

    /* --------------------------------------------------------
       CREATE USER
    -------------------------------------------------------- */

    const user =
      await User.create({
        fullName: cleanFullName,
        email: cleanEmail,
        password: hashedPassword,
        phone: "",
        address: "",
        role: "user",
      });

    /* --------------------------------------------------------
       CREATE JWT TOKEN
    -------------------------------------------------------- */

    const token =
      jwt.sign(
        {
          id: user._id.toString(),
          email: user.email,
          role: user.role || "user",
        },
        JWT_SECRET,
        {
          expiresIn: "7d",
        }
      );

    /* --------------------------------------------------------
       RESPONSE
       NEVER SEND PASSWORD
    -------------------------------------------------------- */

    return res.status(201).json({
      success: true,

      message:
        "Registration successful.",

      token,

      user: {
        id: user._id,
        fullName: user.fullName,
        name: user.fullName,
        email: user.email,
        phone: user.phone || "",
        address: user.address || "",
        role: user.role || "user",
      },
    });
  } catch (error) {
    console.error(
      "REGISTER ERROR:",
      error
    );

    /* Duplicate email */

    if (error.code === 11000) {
      return res.status(400).json({
        message:
          "An account with this email already exists.",
      });
    }

    /* Mongoose validation error */

    if (
      error.name ===
      "ValidationError"
    ) {
      const validationMessages =
        Object.values(
          error.errors
        )
          .map(
            (item) =>
              item.message
          )
          .join(", ");

      return res.status(400).json({
        message:
          validationMessages ||
          "Please provide all required user information.",
      });
    }

    return res.status(500).json({
      message:
        "Unable to register user.",
    });
  }
});

/* ============================================================
   LOGIN USER

   POST /api/users/login
============================================================ */

router.post("/login", async (req, res) => {
  try {
    const {
      email,
      password,
    } = req.body;

    /* --------------------------------------------------------
       VALIDATION
    -------------------------------------------------------- */

    if (!email || !password) {
      return res.status(400).json({
        message:
          "Email and password are required.",
      });
    }

    const cleanEmail = email
      .trim()
      .toLowerCase();

    /* --------------------------------------------------------
       FIND USER
    -------------------------------------------------------- */

    const user =
      await User.findOne({
        email: cleanEmail,
      });

    if (!user) {
      return res.status(401).json({
        message:
          "Invalid email or password.",
      });
    }

    /* --------------------------------------------------------
       CHECK PASSWORD
    -------------------------------------------------------- */

    const passwordCorrect =
      await bcrypt.compare(
        password,
        user.password
      );

    if (!passwordCorrect) {
      return res.status(401).json({
        message:
          "Invalid email or password.",
      });
    }

    /* --------------------------------------------------------
       CREATE JWT TOKEN
    -------------------------------------------------------- */

    const token =
      jwt.sign(
        {
          id: user._id.toString(),
          email: user.email,
          role: user.role || "user",
        },
        JWT_SECRET,
        {
          expiresIn: "7d",
        }
      );

    /* --------------------------------------------------------
       LOGIN RESPONSE
    -------------------------------------------------------- */

    return res.status(200).json({
      success: true,

      message:
        "Login successful.",

      token,

      user: {
        id: user._id,
        fullName:
          user.fullName ||
          user.name ||
          "",

        name:
          user.fullName ||
          user.name ||
          "",

        email:
          user.email,

        phone:
          user.phone || "",

        address:
          user.address || "",

        role:
          user.role || "user",
      },
    });
  } catch (error) {
    console.error(
      "LOGIN ERROR:",
      error
    );

    return res.status(500).json({
      message:
        "Unable to login.",
    });
  }
});

/* ============================================================
   UPDATE USER PROFILE

   PUT /api/users/profile
============================================================ */

router.put(
  "/profile",
  async (req, res) => {
    try {
      const {
        currentEmail,
        fullName,
        name,
        email,
        phone,
        address,
      } = req.body;

      console.log(
        "PROFILE UPDATE REQUEST:",
        {
          currentEmail,
          fullName,
          email,
          phone,
          address,
        }
      );

      /* ------------------------------------------------------
         VALIDATE CURRENT EMAIL
      ------------------------------------------------------ */

      if (
        !currentEmail ||
        !String(
          currentEmail
        ).trim()
      ) {
        return res.status(400).json({
          message:
            "Current email is required.",
        });
      }

      const cleanCurrentEmail =
        String(
          currentEmail
        )
          .trim()
          .toLowerCase();

      /* ------------------------------------------------------
         FIND CURRENT USER
      ------------------------------------------------------ */

      const user =
        await User.findOne({
          email:
            cleanCurrentEmail,
        });

      if (!user) {
        return res.status(404).json({
          message:
            "User account not found.",
        });
      }

      /* ------------------------------------------------------
         VALIDATE FULL NAME
      ------------------------------------------------------ */

      const cleanFullName =
        String(
          fullName ||
            name ||
            ""
        ).trim();

      if (
        cleanFullName.length < 2
      ) {
        return res.status(400).json({
          message:
            "Full name must contain at least 2 characters.",
        });
      }

      /* ------------------------------------------------------
         VALIDATE NEW EMAIL
      ------------------------------------------------------ */

      const cleanEmail =
        String(
          email || ""
        )
          .trim()
          .toLowerCase();

      if (!cleanEmail) {
        return res.status(400).json({
          message:
            "Email is required.",
        });
      }

      /* ------------------------------------------------------
         CHECK WHETHER EMAIL CHANGED
      ------------------------------------------------------ */

      if (
        cleanEmail !==
        cleanCurrentEmail
      ) {
        const emailAlreadyUsed =
          await User.findOne({
            email: cleanEmail,
            _id: {
              $ne: user._id,
            },
          });

        if (emailAlreadyUsed) {
          return res.status(400).json({
            message:
              "This email address is already used by another account.",
          });
        }
      }

      /* ------------------------------------------------------
         UPDATE USER
      ------------------------------------------------------ */

      user.fullName =
        cleanFullName;

      user.email =
        cleanEmail;

      user.phone =
        String(
          phone || ""
        ).trim();

      user.address =
        String(
          address || ""
        ).trim();

      /* ------------------------------------------------------
         SAVE
      ------------------------------------------------------ */

      await user.save();

      /* ------------------------------------------------------
         CREATE NEW TOKEN
         Useful when email changes.
      ------------------------------------------------------ */

      const token =
        jwt.sign(
          {
            id: user._id.toString(),
            email: user.email,
            role:
              user.role || "user",
          },
          JWT_SECRET,
          {
            expiresIn: "7d",
          }
        );

      /* ------------------------------------------------------
         RESPONSE
         NEVER SEND PASSWORD
      ------------------------------------------------------ */

      return res.status(200).json({
        success: true,

        message:
          "Profile updated successfully.",

        token,

        user: {
          id: user._id,

          _id: user._id,

          fullName:
            user.fullName,

          name:
            user.fullName,

          email:
            user.email,

          phone:
            user.phone || "",

          address:
            user.address || "",

          role:
            user.role || "user",
        },
      });
    } catch (error) {
      console.error(
        "PROFILE UPDATE ERROR:",
        error
      );

      /* Duplicate email */

      if (
        error.code === 11000
      ) {
        return res.status(400).json({
          message:
            "This email address is already used by another account.",
        });
      }

      /* Mongoose validation */

      if (
        error.name ===
        "ValidationError"
      ) {
        const validationMessages =
          Object.values(
            error.errors
          )
            .map(
              (item) =>
                item.message
            )
            .join(", ");

        return res.status(400).json({
          message:
            validationMessages ||
            "Invalid profile information.",
        });
      }

      return res.status(500).json({
        message:
          "Unable to update profile.",
      });
    }
  }
);

/* ============================================================
   EXPORT
============================================================ */

module.exports = router;