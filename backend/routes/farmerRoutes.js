// Import the Express framework.
const express = require("express");

// Import bcryptjs for securely hashing and comparing passwords.
const bcrypt = require("bcryptjs");

// Import jsonwebtoken for creating authentication tokens.
const jwt = require("jsonwebtoken");

// Import the Farmer MongoDB/Mongoose model.
const Farmer = require("../models/Farmer");

// Create an Express router.
const router = express.Router();


// =====================================================
// JWT SECRET
// =====================================================

// Get the JWT secret from the .env file.
// If JWT_SECRET is not available, use the default secret.
const JWT_SECRET =
  process.env.JWT_SECRET || "bedra_farmhub_secret_2026";


// =====================================================
// HELPER - CREATE JWT
// =====================================================

// Create a reusable function to generate a JWT token for a farmer.
const createToken = (farmer) => {

  // Create and return a signed JWT token.
  return jwt.sign(

    // Data stored inside the JWT payload.
    {
      // Store the farmer MongoDB ID.
      id: farmer._id.toString(),

      // Store the farmer email.
      email: farmer.email,

      // Store the user's role as farmer.
      role: "farmer",
    },

    // Use the JWT secret to sign the token.
    JWT_SECRET,

    // Token configuration.
    {
      // Token will expire after 7 days.
      expiresIn: "7d",
    }
  );
};


// =====================================================
// FARMER REGISTER
// POST /api/farmers/register
// =====================================================

// Create a POST API for farmer registration.
router.post("/register", async (req, res) => {

  // Start try block to handle possible errors.
  try {

    // Get registration data from the request body.
    const {
      fullName,
      farmName,
      email,
      phone,
      password,
    } = req.body;


    // ---------------------------------------------
    // Validate required fields
    // ---------------------------------------------

    // Check whether any required field is missing.
    if (
      !fullName ||
      !farmName ||
      !email ||
      !phone ||
      !password
    ) {

      // Return HTTP 400 Bad Request.
      return res.status(400).json({

        // Tell frontend that the operation failed.
        success: false,

        // Send an error message.
        message: "Please fill all required fields.",
      });
    }


    // ---------------------------------------------
    // Validate password
    // ---------------------------------------------

    // Check whether password has fewer than 8 characters.
    if (password.length < 8) {

      // Return HTTP 400 Bad Request.
      return res.status(400).json({

        // Registration failed.
        success: false,

        // Explain the password requirement.
        message:
          "Password must contain at least 8 characters.",
      });
    }


    // ---------------------------------------------
    // Normalize email
    // ---------------------------------------------

    // Remove extra spaces and convert email to lowercase.
    const normalizedEmail = email.trim().toLowerCase();


    // ---------------------------------------------
    // Check existing farmer
    // ---------------------------------------------

    // Search MongoDB for an existing farmer with this email.
    const existingFarmer = await Farmer.findOne({
      email: normalizedEmail,
    });


    // Check whether a farmer already exists.
    if (existingFarmer) {

      // Return HTTP 409 Conflict.
      return res.status(409).json({

        // Registration failed.
        success: false,

        // Inform the user that email already exists.
        message:
          "An account with this email already exists.",
      });
    }


    // ---------------------------------------------
    // Hash password
    // ---------------------------------------------

    // Convert the plain password into a secure hashed password.
    const hashedPassword = await bcrypt.hash(
      password,

      // Number of salt rounds used by bcrypt.
      10
    );


    // ---------------------------------------------
    // Create farmer
    // ---------------------------------------------

    // Create and save a new farmer document in MongoDB.
    const farmer = await Farmer.create({

      // Save farmer's full name after removing extra spaces.
      fullName: fullName.trim(),

      // Save farm name after removing extra spaces.
      farmName: farmName.trim(),

      // Save normalized email.
      email: normalizedEmail,

      // Save phone number after removing extra spaces.
      phone: phone.trim(),

      // Save the hashed password instead of plain password.
      password: hashedPassword,


      // Profile fields start empty.
      farmType: "",

      // Farm address initially empty.
      address: "",

      // Village initially empty.
      village: "",

      // District initially empty.
      district: "",

      // State initially empty.
      state: "",

      // Pincode initially empty.
      pincode: "",
    });


    // ---------------------------------------------
    // Generate token
    // ---------------------------------------------

    // Create a JWT token for the newly registered farmer.
    const token = createToken(farmer);


    // ---------------------------------------------
    // Response
    // ---------------------------------------------

    // Send successful registration response.
    return res.status(201).json({

      // Tell frontend registration was successful.
      success: true,

      // Success message.
      message: "Farmer registered successfully.",

      // Send JWT token to frontend.
      token,


      // Send farmer information to frontend.
      farmer: {

        // Send farmer MongoDB ID.
        id: farmer._id,

        // Send farmer full name.
        fullName: farmer.fullName,

        // Send farm name.
        farmName: farmer.farmName,

        // Send email.
        email: farmer.email,

        // Send phone number.
        phone: farmer.phone,

        // Send farm type.
        farmType: farmer.farmType,

        // Send farm address.
        address: farmer.address,

        // Send village.
        village: farmer.village,

        // Send district.
        district: farmer.district,

        // Send state.
        state: farmer.state,

        // Send pincode.
        pincode: farmer.pincode,
      },
    });

  } catch (error) {

    // Print registration error in backend console.
    console.error(
      "Farmer registration error:",
      error
    );


    // ---------------------------------------------
    // MongoDB duplicate key
    // ---------------------------------------------

    // Check whether MongoDB reported a duplicate value.
    if (error.code === 11000) {

      // Return HTTP 409 Conflict.
      return res.status(409).json({

        // Registration failed.
        success: false,

        // Inform the user about duplicate email.
        message:
          "An account with this email already exists.",
      });
    }


    // Return HTTP 500 Internal Server Error.
    return res.status(500).json({

      // Registration failed.
      success: false,

      // General server error message.
      message:
        "Server error during registration.",
    });
  }
});


// =====================================================
// FARMER LOGIN
// POST /api/farmers/login
// =====================================================

// Create a POST API for farmer login.
router.post("/login", async (req, res) => {

  // Start try block for error handling.
  try {

    // Get email and password from request body.
    const {
      email,
      password,
    } = req.body;


    // ---------------------------------------------
    // Validate fields
    // ---------------------------------------------

    // Check whether email or password is missing.
    if (!email || !password) {

      // Return HTTP 400 Bad Request.
      return res.status(400).json({

        // Login failed.
        success: false,

        // Tell frontend what is missing.
        message:
          "Email and password are required.",
      });
    }


    // ---------------------------------------------
    // Normalize email
    // ---------------------------------------------

    // Remove spaces and convert email to lowercase.
    const normalizedEmail = email
      .trim()
      .toLowerCase();


    // ---------------------------------------------
    // Find farmer
    // ---------------------------------------------

    // Find farmer in MongoDB using normalized email.
    const farmer = await Farmer.findOne({
      email: normalizedEmail,
    });


    // Check whether farmer was found.
    if (!farmer) {

      // Return HTTP 401 Unauthorized.
      return res.status(401).json({

        // Login failed.
        success: false,

        // Use a generic message for security.
        message:
          "Invalid email or password.",
      });
    }


    // ---------------------------------------------
    // Compare password
    // ---------------------------------------------

    // Compare entered password with stored hashed password.
    const passwordMatch = await bcrypt.compare(
      password,
      farmer.password
    );


    // Check whether passwords match.
    if (!passwordMatch) {

      // Return HTTP 401 Unauthorized.
      return res.status(401).json({

        // Login failed.
        success: false,

        // Generic authentication error.
        message:
          "Invalid email or password.",
      });
    }


    // ---------------------------------------------
    // Generate JWT
    // ---------------------------------------------

    // Create JWT token after successful login.
    const token = createToken(farmer);


    // ---------------------------------------------
    // Response
    // ---------------------------------------------

    // Send successful login response.
    return res.status(200).json({

      // Tell frontend login was successful.
      success: true,

      // Success message.
      message: "Login successful.",

      // Send authentication token.
      token,


      // Send farmer information.
      farmer: {

        // Send farmer ID.
        id: farmer._id,

        // Send full name.
        fullName: farmer.fullName,

        // Send farm name.
        farmName: farmer.farmName,

        // Send email.
        email: farmer.email,

        // Send phone number.
        phone: farmer.phone,

        // Send farm type.
        farmType: farmer.farmType || "",

        // Send farm address.
        address: farmer.address || "",

        // Send village.
        village: farmer.village || "",

        // Send district.
        district: farmer.district || "",

        // Send state.
        state: farmer.state || "",

        // Send pincode.
        pincode: farmer.pincode || "",
      },
    });

  } catch (error) {

    // Print login error in backend console.
    console.error(
      "Farmer login error:",
      error
    );

    // Return HTTP 500 Internal Server Error.
    return res.status(500).json({

      // Login failed.
      success: false,

      // Server error message.
      message:
        "Server error during login.",
    });
  }
});


// =====================================================
// GET FARMER PROFILE
// GET /api/farmers/profile/:email
// =====================================================

// Create a GET API to retrieve a farmer profile.
router.get(
  "/profile/:email",

  // Make the route function asynchronous.
  async (req, res) => {

    // Start error handling.
    try {

      // Get email from URL parameter.
      const email = decodeURIComponent(
        req.params.email
      )

        // Remove extra spaces.
        .trim()

        // Convert email to lowercase.
        .toLowerCase();


      // Find farmer using email.
      const farmer = await Farmer.findOne({
        email,
      })

        // Do not return password from database.
        .select("-password")

        // Convert Mongoose document into normal JavaScript object.
        .lean();


      // Check whether farmer exists.
      if (!farmer) {

        // Return HTTP 404 Not Found.
        return res.status(404).json({

          // Request failed.
          success: false,

          // Error message.
          message: "Farmer not found.",
        });
      }


      // Return farmer profile.
      return res.status(200).json({

        // Request successful.
        success: true,

        // Send farmer details.
        farmer,
      });

    } catch (error) {

      // Print profile loading error.
      console.error(
        "Get farmer profile error:",
        error
      );

      // Return HTTP 500 Internal Server Error.
      return res.status(500).json({

        // Request failed.
        success: false,

        // Error message.
        message:
          "Unable to load farmer profile.",
      });
    }
  }
);


// =====================================================
// UPDATE FARMER PROFILE
// PUT /api/farmers/profile/:email
// =====================================================

// Create a PUT API to update farmer profile.
router.put(
  "/profile/:email",

  // Make the route function asynchronous.
  async (req, res) => {

    // Start error handling.
    try {

      // Get email from URL parameter.
      const email = decodeURIComponent(
        req.params.email
      )

        // Remove extra spaces.
        .trim()

        // Convert email to lowercase.
        .toLowerCase();


      // Get profile information from request body.
      const {
        fullName,
        farmName,
        phone,
        farmType,
        address,
        village,
        district,
        state,
        pincode,
      } = req.body;


      // ---------------------------------------------
      // Validate email
      // ---------------------------------------------

      // Check whether email exists.
      if (!email) {

        // Return HTTP 400 Bad Request.
        return res.status(400).json({

          // Update failed.
          success: false,

          // Error message.
          message:
            "Farmer email is required.",
        });
      }


      // ---------------------------------------------
      // Validate basic information
      // ---------------------------------------------

      // Check full name.
      if (!fullName || !fullName.trim()) {

        // Return HTTP 400 Bad Request.
        return res.status(400).json({

          // Update failed.
          success: false,

          // Error message.
          message:
            "Please enter your full name.",
        });
      }


      // Check farm name.
      if (!farmName || !farmName.trim()) {

        // Return HTTP 400 Bad Request.
        return res.status(400).json({

          // Update failed.
          success: false,

          // Error message.
          message:
            "Please enter your farm name.",
        });
      }


      // Check phone number.
      if (!phone || !phone.trim()) {

        // Return HTTP 400 Bad Request.
        return res.status(400).json({

          // Update failed.
          success: false,

          // Error message.
          message:
            "Please enter your phone number.",
        });
      }


      // ---------------------------------------------
      // Validate address
      // ---------------------------------------------

      // Check farm address.
      if (!address || !address.trim()) {

        // Return HTTP 400 Bad Request.
        return res.status(400).json({

          // Update failed.
          success: false,

          // Error message.
          message:
            "Please enter your farm address.",
        });
      }


      // Check village.
      if (!village || !village.trim()) {

        // Return HTTP 400 Bad Request.
        return res.status(400).json({

          // Update failed.
          success: false,

          // Error message.
          message:
            "Please enter your village.",
        });
      }


      // Check district.
      if (!district || !district.trim()) {

        // Return HTTP 400 Bad Request.
        return res.status(400).json({

          // Update failed.
          success: false,

          // Error message.
          message:
            "Please enter your district.",
        });
      }


      // Check state.
      if (!state || !state.trim()) {

        // Return HTTP 400 Bad Request.
        return res.status(400).json({

          // Update failed.
          success: false,

          // Error message.
          message:
            "Please enter your state.",
        });
      }


      // ---------------------------------------------
      // Validate pincode
      // ---------------------------------------------

      // Convert pincode to string and remove extra spaces.
      const cleanPincode = String(
        pincode || ""
      ).trim();


      // Check whether pincode contains exactly 6 digits.
      if (!/^\d{6}$/.test(cleanPincode)) {

        // Return HTTP 400 Bad Request.
        return res.status(400).json({

          // Update failed.
          success: false,

          // Error message.
          message:
            "Please enter a valid 6-digit pincode.",
        });
      }


      // ---------------------------------------------
      // Find farmer
      // ---------------------------------------------

      // Find the farmer using the email.
      const farmer = await Farmer.findOne({
        email,
      });


      // Check whether farmer exists.
      if (!farmer) {

        // Return HTTP 404 Not Found.
        return res.status(404).json({

          // Update failed.
          success: false,

          // Error message.
          message: "Farmer not found.",
        });
      }


      // ---------------------------------------------
      // Update farmer information
      // ---------------------------------------------

      // Update farmer full name.
      farmer.fullName = fullName.trim();

      // Update farm name.
      farmer.farmName = farmName.trim();

      // Update phone number.
      farmer.phone = phone.trim();

      // Update farm type.
      // If no farm type is provided, save an empty string.
      farmer.farmType = farmType
        ? farmType.trim()
        : "";

      // Update farm address.
      farmer.address = address.trim();

      // Update village.
      farmer.village = village.trim();

      // Update district.
      farmer.district = district.trim();

      // Update state.
      farmer.state = state.trim();

      // Update pincode.
      farmer.pincode = cleanPincode;


      // ---------------------------------------------
      // Save to MongoDB
      // ---------------------------------------------

      // Save all updated information to MongoDB.
      await farmer.save();


      // ---------------------------------------------
      // Return updated farmer
      // ---------------------------------------------

      // Find the updated farmer again.
      const updatedFarmer =
        await Farmer.findById(farmer._id)

          // Do not return password.
          .select("-password")

          // Convert document into normal JavaScript object.
          .lean();


      // Send successful response.
      return res.status(200).json({

        // Update successful.
        success: true,

        // Success message.
        message:
          "Farmer profile updated successfully.",

        // Send updated farmer details.
        farmer: updatedFarmer,
      });

    } catch (error) {

      // Print update error in backend console.
      console.error(
        "Update farmer profile error:",
        error
      );

      // Return HTTP 500 Internal Server Error.
      return res.status(500).json({

        // Update failed.
        success: false,

        // Error message.
        message:
          "Unable to update farmer profile.",

        // Send actual error message.
        // This is useful during development/debugging.
        error: error.message,
      });
    }
  }
);


// =====================================================
// GET ALL FARMERS
// GET /api/farmers
// =====================================================

// Create a GET API to retrieve all farmers.
router.get("/", async (req, res) => {

  // Start error handling.
  try {

    // Get all farmers from MongoDB.
    const farmers = await Farmer.find()

      // Do not return farmer passwords.
      .select("-password")

      // Show newest farmers first.
      .sort({ createdAt: -1 })

      // Convert Mongoose documents into normal objects.
      .lean();


    // Return successful response.
    return res.status(200).json({

      // Request successful.
      success: true,

      // Send list of farmers.
      farmers,
    });

  } catch (error) {

    // Print error in backend console.
    console.error(
      "Get farmers error:",
      error
    );

    // Return HTTP 500 Internal Server Error.
    return res.status(500).json({

      // Request failed.
      success: false,

      // Error message.
      message:
        "Unable to load farmers.",
    });
  }
});


// =====================================================
// EXPORT ROUTER
// =====================================================

// Export the router so it can be used in server.js/app.js.
module.exports = router;