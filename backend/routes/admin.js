// NEW FILE: backend/routes/admin.js
//
// All routes here require a valid token AND the Admin role.
// Mount this in server.js as app.use("/api/admin", adminRoutes)

const express = require("express");
const bcrypt = require("bcryptjs");
const db = require("../config/db");
const requireAuth = require("../middleware/auth");
const adminOnly = require("../middleware/adminOnly");

const router = express.Router();

router.use(requireAuth, adminOnly);

// Guards student-management endpoints against being pointed at an
// Admin account (whether by mistake or a crafted request).
async function findManagedStudent(id) {
  const [rows] = await db.query("SELECT user_id, role FROM users WHERE user_id = ?", [id]);
  if (rows.length === 0 || rows[0].role !== "Student") return null;
  return rows[0];
}

// GET /api/admin/students
// List every student with their latest score, level, account status
// and last login, for the user-management table.
router.get("/students", async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT u.user_id, u.full_name, u.email, u.status, u.created_at,
              (SELECT MAX(login_time) FROM login_audit WHERE user_id = u.user_id) AS last_login,
              (SELECT burnout_score FROM burnout_assessments
                WHERE user_id = u.user_id
                ORDER BY assessment_date DESC, assessment_id DESC LIMIT 1) AS latest_score,
              (SELECT burnout_level FROM burnout_assessments
                WHERE user_id = u.user_id
                ORDER BY assessment_date DESC, assessment_id DESC LIMIT 1) AS latest_level,
              (SELECT COUNT(*) FROM burnout_assessments WHERE user_id = u.user_id) AS total_assessments
       FROM users u
       WHERE u.role = 'Student'
       ORDER BY latest_score DESC`
    );
    res.json({ students: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error while fetching students" });
  }
});

// PATCH /api/admin/students/:id/status
// Body: { status: 'Active' | 'Inactive' }
// Deactivate a dormant/problem account, or reactivate one.
router.patch("/students/:id/status", async (req, res) => {
  const { status } = req.body;
  if (!["Active", "Inactive"].includes(status)) {
    return res.status(400).json({ message: "Invalid status value" });
  }

  try {
    const student = await findManagedStudent(req.params.id);
    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    await db.query("UPDATE users SET status = ? WHERE user_id = ?", [status, req.params.id]);
    res.json({ message: status === "Active" ? "Account reactivated" : "Account deactivated" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error while updating account status" });
  }
});

// PATCH /api/admin/students/:id/password
// Body: { password }
// Resets a student's password on their behalf (e.g. locked out student).
router.patch("/students/:id/password", async (req, res) => {
  const { password } = req.body;
  if (!password || password.length < 6) {
    return res.status(400).json({ message: "Password must be at least 6 characters" });
  }

  try {
    const student = await findManagedStudent(req.params.id);
    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    const hashed = await bcrypt.hash(password, 10);
    await db.query("UPDATE users SET password = ? WHERE user_id = ?", [hashed, req.params.id]);
    res.json({ message: "Password updated" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error while resetting password" });
  }
});

// DELETE /api/admin/students/:id
// Permanently removes the student and (via FK cascades) their
// assessments, appointments, notifications and login history.
router.delete("/students/:id", async (req, res) => {
  try {
    const student = await findManagedStudent(req.params.id);
    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    await db.query("DELETE FROM users WHERE user_id = ?", [req.params.id]);
    res.json({ message: "Student profile deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error while deleting student" });
  }
});

// POST /api/admin/students/:id/alert
// Body: { message }
// Sends a one-off notification, e.g. to a high-risk student who
// hasn't booked a session or logged in recently.
router.post("/students/:id/alert", async (req, res) => {
  const { message } = req.body;
  if (!message || !message.trim()) {
    return res.status(400).json({ message: "Alert message is required" });
  }

  try {
    const student = await findManagedStudent(req.params.id);
    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    await db.query(
      "INSERT INTO notifications (user_id, message) VALUES (?, ?)",
      [req.params.id, message.trim()]
    );
    res.status(201).json({ message: "Alert sent" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error while sending alert" });
  }
});

// ---------- COUNSELLOR MANAGEMENT ----------
// Counsellors are seeded in SQL today; these let the admin add, edit
// and remove them without touching the database directly.

// GET /api/admin/counselors
router.get("/counselors", async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT counselor_id, full_name, title, specialty, available_days, created_at FROM counselors ORDER BY full_name"
    );
    res.json({ counselors: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error while fetching counsellors" });
  }
});

// POST /api/admin/counselors
// Body: { full_name, title, specialty, available_days }
router.post("/counselors", async (req, res) => {
  const { full_name, title, specialty, available_days } = req.body;
  if (!full_name || !title || !specialty || !available_days) {
    return res.status(400).json({ message: "All counsellor fields are required" });
  }

  try {
    const [result] = await db.query(
      "INSERT INTO counselors (full_name, title, specialty, available_days) VALUES (?, ?, ?, ?)",
      [full_name, title, specialty, available_days]
    );
    res.status(201).json({ message: "Counsellor added", counselor_id: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error while adding counsellor" });
  }
});

// PUT /api/admin/counselors/:id
// Body: { full_name, title, specialty, available_days }
router.put("/counselors/:id", async (req, res) => {
  const { full_name, title, specialty, available_days } = req.body;
  if (!full_name || !title || !specialty || !available_days) {
    return res.status(400).json({ message: "All counsellor fields are required" });
  }

  try {
    const [result] = await db.query(
      "UPDATE counselors SET full_name = ?, title = ?, specialty = ?, available_days = ? WHERE counselor_id = ?",
      [full_name, title, specialty, available_days, req.params.id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Counsellor not found" });
    }
    res.json({ message: "Counsellor updated" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error while updating counsellor" });
  }
});

// DELETE /api/admin/counselors/:id
// Cascades: deletes this counsellor's appointments too.
router.delete("/counselors/:id", async (req, res) => {
  try {
    const [result] = await db.query("DELETE FROM counselors WHERE counselor_id = ?", [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Counsellor not found" });
    }
    res.json({ message: "Counsellor removed" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error while removing counsellor" });
  }
});

// GET /api/admin/stats
// Summary counts for the top of the admin dashboard.
router.get("/stats", async (req, res) => {
  try {
    const [[totals]] = await db.query(
      `SELECT
        (SELECT COUNT(*) FROM users WHERE role = 'Student') AS total_students,
        (SELECT COUNT(*) FROM burnout_assessments) AS total_assessments,
        (SELECT COUNT(*) FROM burnout_assessments WHERE burnout_level = 'High') AS high_risk_count,
        (SELECT COUNT(*) FROM appointments WHERE status = 'Pending') AS pending_appointments`
    );
    res.json({ stats: totals });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error while fetching stats" });
  }
});

// GET /api/admin/appointments
// Every booked appointment across all students.
router.get("/appointments", async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT a.appointment_id, a.appointment_date, a.time_slot, a.reason, a.status,
              u.user_id AS student_id, u.full_name AS student_name, u.email AS student_email,
              c.full_name AS counselor_name
       FROM appointments a
       JOIN users u ON u.user_id = a.user_id
       JOIN counselors c ON c.counselor_id = a.counselor_id
       ORDER BY a.appointment_date DESC, a.time_slot DESC`
    );
    res.json({ appointments: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error while fetching appointments" });
  }
});

// PATCH /api/admin/appointments/:id/status
// Body: { status: 'Confirmed' | 'Completed' | 'Cancelled' }
router.patch("/appointments/:id/status", async (req, res) => {
  const { status } = req.body;
  const allowed = ["Pending", "Confirmed", "Completed", "Cancelled"];

  if (!allowed.includes(status)) {
    return res.status(400).json({ message: "Invalid status value" });
  }

  try {
    await db.query(
      "UPDATE appointments SET status = ? WHERE appointment_id = ?",
      [status, req.params.id]
    );
    res.json({ message: "Appointment status updated" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error while updating appointment" });
  }
});

// GET /api/admin/students/:id/history
// Full assessment history for one student, for the detail view.
router.get("/students/:id/history", async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT assessment_id, assessment_date, burnout_score, burnout_level
       FROM burnout_assessments
       WHERE user_id = ?
       ORDER BY assessment_date DESC, assessment_id DESC`,
      [req.params.id]
    );
    res.json({ assessments: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error while fetching student history" });
  }
});

module.exports = router;
