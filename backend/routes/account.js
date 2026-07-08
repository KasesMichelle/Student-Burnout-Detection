// Self-service account management. A logged-in user manages only
// their own row here — no admin privileges required or granted.

const express = require("express");
const db = require("../config/db");
const requireAuth = require("../middleware/auth");

const router = express.Router();

// PATCH /api/account/deactivate
// The user disables their own login without deleting their history.
router.patch("/deactivate", requireAuth, async (req, res) => {
  if (req.user.role === "Admin") {
    return res.status(400).json({
      message: "Admin accounts can't be deactivated from here. Ask another admin for help.",
    });
  }

  try {
    await db.query("UPDATE users SET status = 'Inactive' WHERE user_id = ?", [req.user.user_id]);
    await db.query(
      `UPDATE login_audit SET logout_time = NOW()
       WHERE user_id = ? AND logout_time IS NULL`,
      [req.user.user_id]
    );
    res.json({ message: "Your account has been deactivated." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error while deactivating your account" });
  }
});

// DELETE /api/account
// Permanently removes the user and (via FK cascades) all of their
// assessments, appointments, notifications and login history.
router.delete("/", requireAuth, async (req, res) => {
  if (req.user.role === "Admin") {
    return res.status(400).json({
      message: "Admin accounts can't be deleted from here. Ask another admin for help.",
    });
  }

  try {
    await db.query("DELETE FROM users WHERE user_id = ?", [req.user.user_id]);
    res.json({ message: "Your account has been permanently deleted." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error while deleting your account" });
  }
});

module.exports = router;
