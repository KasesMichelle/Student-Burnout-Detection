// NEW FILE: backend/routes/appointments.js
//
// Powers the Counsellor booking page.
// Requires the counselors and appointments tables from upgrade_v2.sql.

const express = require("express");
const db = require("../config/db");
const requireAuth = require("../middleware/auth");

const router = express.Router();

// GET /api/appointments/counselors
// List all counselors for the booking form.
router.get("/counselors", requireAuth, async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT counselor_id, full_name, title, specialty, available_days FROM counselors ORDER BY full_name"
    );
    res.json({ counselors: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error while fetching counselors" });
  }
});

// GET /api/appointments/mine
// The logged-in student's bookings, newest first.
router.get("/mine", requireAuth, async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT a.appointment_id, a.appointment_date, a.time_slot, a.reason, a.status,
              c.full_name AS counselor_name, c.title AS counselor_title
       FROM appointments a
       JOIN counselors c ON c.counselor_id = a.counselor_id
       WHERE a.user_id = ?
       ORDER BY a.appointment_date DESC, a.time_slot DESC`,
      [req.user.user_id]
    );
    res.json({ appointments: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error while fetching appointments" });
  }
});

// POST /api/appointments/book
// Body: { counselor_id, appointment_date, time_slot, reason }
router.post("/book", requireAuth, async (req, res) => {
  const { counselor_id, appointment_date, time_slot, reason } = req.body;

  if (!counselor_id || !appointment_date || !time_slot) {
    return res.status(400).json({ message: "Counselor, date and time slot are required" });
  }

  const chosen = new Date(appointment_date);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (chosen < today) {
    return res.status(400).json({ message: "Choose a date from today onwards" });
  }

  try {
    const [result] = await db.query(
      `INSERT INTO appointments (user_id, counselor_id, appointment_date, time_slot, reason)
       VALUES (?, ?, ?, ?, ?)`,
      [req.user.user_id, counselor_id, appointment_date, time_slot, reason || null]
    );
    res.status(201).json({
      message: "Appointment booked. The counsellor will confirm shortly.",
      appointment_id: result.insertId,
    });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ message: "That slot is taken. Pick another time." });
    }
    console.error(err);
    res.status(500).json({ message: "Server error while booking appointment" });
  }
});

// PATCH /api/appointments/:id/cancel
router.patch("/:id/cancel", requireAuth, async (req, res) => {
  try {
    const [result] = await db.query(
      `UPDATE appointments SET status = 'Cancelled'
       WHERE appointment_id = ? AND user_id = ? AND status IN ('Pending','Confirmed')`,
      [req.params.id, req.user.user_id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Appointment not found or already closed" });
    }
    res.json({ message: "Appointment cancelled" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error while cancelling appointment" });
  }
});

module.exports = router;
