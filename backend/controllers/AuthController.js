const bcrypt = require("bcryptjs");
const User = require("../models/UserModel");

exports.register = (req, res) => {
  const { full_name, email, password } = req.body;

  const hashed = bcrypt.hashSync(password, 10);

  User.create({ full_name, email, password: hashed }, (err) => {
    if (err) return res.status(500).json(err);

    res.json({ message: "User registered successfully ✅" });
  });
};

exports.login = (req, res) => {
  const { email, password } = req.body;

  User.findByEmail(email, (err, results) => {
    if (err) return res.status(500).json(err);

    if (results.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    const user = results[0];

    const match = bcrypt.compareSync(password, user.password);

    if (!match) {
      return res.status(401).json({ message: "Wrong password" });
    }

    res.json({
      message: "Login successful 🚀",
      user: {
        user_id: user.user_id,
        full_name: user.full_name,
        email: user.email,
        role: user.role
      }
    });
  });
};