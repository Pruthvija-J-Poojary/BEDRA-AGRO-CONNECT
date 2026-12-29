const Farmer = require("../models/Farmer");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

exports.loginFarmer = async (req, res) => {
  const { email, password } = req.body;

  try {
    const farmer = await Farmer.findOne({ email });

    if (!farmer) {
      return res.status(404).json({
        message: "Farmer not found",
      });
    }

    const match = await bcrypt.compare(password, farmer.password);

    if (!match) {
      return res.status(400).json({
        message: "Incorrect Password",
      });
    }

    const token = jwt.sign(
      { id: farmer._id },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.json({
      token,
      farmer,
    });
  } catch (err) {
    res.status(500).json(err);
  }
};