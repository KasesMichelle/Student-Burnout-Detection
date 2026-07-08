const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../config/db");
const requireAuth = require("../middleware/auth");

const router = express.Router();

router.post("/register", async (req, res) => {
  const { full_name, email, password } = req.body;

  if (!full_name || !email || !password) {
    return res.status(400).json({ message: "All fields are required" });
  }

  try {
    const [existing] = await db.query("SELECT user_id FROM users WHERE email = ?", [email]);
    if (existing.length > 0) {
      return res.status(409).json({ message: "Email already in use" });
    }

    const hashed = await bcrypt.hash(password, 10);

    const [result] = await db.query(
      "INSERT INTO users (full_name, email, password, role) VALUES (?, ?, ?, 'Student')",
      [full_name, email, hashed]
    );

    res.status(201).json({ message: "User registered successfully", user_id: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error during registration" });
  }
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  try {
    const [rows] = await db.query("SELECT * FROM users WHERE email = ?", [email]);
    if (rows.length === 0) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const user = rows[0];
    const validPassword = await bcrypt.compare(password, user.password);

    if (!validPassword) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    if (user.status === "Inactive") {
      return res.status(403).json({
        message: "This account has been deactivated. Contact an administrator to reactivate it.",
      });
    }

    const token = jwt.sign(
      { user_id: user.user_id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "8h" }
    );

    await db.query(
      "INSERT INTO login_audit (user_id, login_time) VALUES (?, NOW())",
      [user.user_id]
    );

    res.json({
      token,
      user: {
        user_id: user.user_id,
        full_name: user.full_name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error during login" });
  }
});

router.post("/logout", requireAuth, async (req, res) => {
  try {
    const [openSessions] = await db.query(
      `SELECT log_id FROM login_audit
       WHERE user_id = ? AND logout_time IS NULL
       ORDER BY login_time DESC LIMIT 1`,
      [req.user.user_id]
    );

    if (openSessions.length > 0) {
      await db.query(
        "UPDATE login_audit SET logout_time = NOW() WHERE log_id = ?",
        [openSessions[0].log_id]
      );
    }

    res.json({ message: "Logged out" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error during logout" });
  }
});

module.exports = router;
