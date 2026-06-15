const express = require("express");
const db = require("../config/db");
const requireAuth = require("../middleware/auth");
const { calculateBurnout } = require("../utils/burnoutCalc");

const router = express.Router();

// POST /api/assessment/submit
router.post("/submit", requireAuth, async (req, res) => {
  const { study_hours, sleep_hours, stress_level, workload, motivation_level } = req.body;

  if (
    study_hours === undefined || sleep_hours === undefined ||
    stress_level === undefined || workload === undefined || motivation_level === undefined
  ) {
    return res.status(400).json({ message: "All five fields are required" });
  }

  try {
    const { score, level, recommendation } = calculateBurnout({
      study_hours, sleep_hours, stress_level, workload, motivation_level,
    });

    const [assessmentResult] = await db.query(
      `INSERT INTO burnout_assessments (user_id, assessment_date, burnout_score, burnout_level)
       VALUES (?, CURDATE(), ?, ?)`,
      [req.user.user_id, score, level]
    );
    const assessmentId = assessmentResult.insertId;

    await db.query(
      `INSERT INTO assessment_responses
       (assessment_id, study_hours, sleep_hours, stress_level, workload, motivation_level)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [assessmentId, study_hours, sleep_hours, stress_level, workload, motivation_level]
    );

    await db.query(
      "INSERT INTO recommendations (assessment_id, recommendation_text) VALUES (?, ?)",
      [assessmentId, recommendation]
    );

    if (level === "Moderate" || level === "High") {
      await db.query(
        "INSERT INTO notifications (user_id, message) VALUES (?, ?)",
        [req.user.user_id, `Your burnout score indicates a ${level.toLowerCase()} risk level.`]
      );
    }

    res.status(201).json({
      assessment_id: assessmentId,
      burnout_score: score,
      burnout_level: level,
      recommendation,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error while submitting assessment" });
  }
});

// GET /api/assessment/history
router.get("/history", requireAuth, async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT assessment_id, assessment_date, burnout_score, burnout_level
       FROM burnout_assessments
       WHERE user_id = ?
       ORDER BY assessment_date DESC, assessment_id DESC`,
      [req.user.user_id]
    );
    res.json({ assessments: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error while fetching history" });
  }
});

// GET /api/assessment/:id
router.get("/:id", requireAuth, async (req, res) => {
  try {
    const [assessments] = await db.query(
      `SELECT assessment_id, assessment_date, burnout_score, burnout_level
       FROM burnout_assessments WHERE assessment_id = ? AND user_id = ?`,
      [req.params.id, req.user.user_id]
    );

    if (assessments.length === 0) {
      return res.status(404).json({ message: "Assessment not found" });
    }

    const [responses] = await db.query(
      `SELECT study_hours, sleep_hours, stress_level, workload, motivation_level
       FROM assessment_responses WHERE assessment_id = ?`,
      [req.params.id]
    );

    const [recs] = await db.query(
      `SELECT recommendation_text FROM recommendations WHERE assessment_id = ?`,
      [req.params.id]
    );

    res.json({
      assessment: assessments[0],
      responses: responses[0] || {},
      recommendation: recs[0]?.recommendation_text || "",
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error while fetching assessment" });
  }
});

module.exports = router;
