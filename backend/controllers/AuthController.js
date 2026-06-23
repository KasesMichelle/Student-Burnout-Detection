const bcrypt = require("bcryptjs");
const User = require("../models/UserModel");

exports.register = (req, res) => {
  const { full_name, email, password } = req.body;

  if (!full_name || !email || !password) {
    return res.status(400).json({ message: "All fields are required." });
  }

  const hashed = bcrypt.hashSync(password, 10);

  User.create({ full_name, email, password: hashed }, (err) => {
    if (err) {
      if (err.code === "ER_DUP_ENTRY") {
        return res.status(400).json({ message: "Email already registered. Please use a different email." });
      }
      return res.status(500).json({ message: "Server error. Please try again." });
    }
    res.json({ message: "User registered successfully" });
  });
};

exports.login = (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required." });
  }

  User.findByEmail(email, (err, results) => {
    if (err) {
      return res.status(500).json({ message: "Server error. Please try again." });
    }

    if (results.length === 0) {
      return res.status(404).json({ message: "No account found with that email." });
    }

    const user = results[0];
    const match = bcrypt.compareSync(password, user.password);

    if (!match) {
      return res.status(401).json({ message: "Incorrect password. Please try again." });
    }

    res.json({
      message: "Login successful",
      user: {
        user_id: user.user_id,
        full_name: user.full_name,
        email: user.email,
        role: user.role
      }
    });
  });
};