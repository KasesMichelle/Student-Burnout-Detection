const express = require("express");
const db = require("../config/db");
const requireAuth = require("../middleware/auth");

const router = express.Router();

// GET /api/notifications
router.get("/", requireAuth, async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT notification_id, message, status, created_at
       FROM notifications WHERE user_id = ? ORDER BY created_at DESC`,
      [req.user.user_id]
    );
    res.json({ notifications: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error while fetching notifications" });
  }
});

// PATCH /api/notifications/:id/read
router.patch("/:id/read", requireAuth, async (req, res) => {
  try {
    await db.query(
      "UPDATE notifications SET status = 'Read' WHERE notification_id = ? AND user_id = ?",
      [req.params.id, req.user.user_id]
    );
    res.json({ message: "Marked as read" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error while updating notification" });
  }
});

module.exports = router;
