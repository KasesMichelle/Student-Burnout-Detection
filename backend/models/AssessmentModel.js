const db = require("../config/db");

const Assessment = {

  // Save assessment result
  saveAssessment: (data, callback) => {
    const sql = `
      INSERT INTO burnout_assessments
      (user_id, assessment_date, burnout_score, burnout_level)
      VALUES (?, NOW(), ?, ?)
    `;
    db.query(sql, [data.user_id, data.score, data.level], callback);
  },

  // Save assessment responses
  saveResponses: (data, callback) => {
    const sql = `
      INSERT INTO assessment_responses
      (assessment_id, study_hours, sleep_hours, stress_level, workload, motivation_level)
      VALUES (?, ?, ?, ?, ?, ?)
    `;
    db.query(sql, [
      data.assessment_id,
      data.study_hours,
      data.sleep_hours,
      data.stress_level,
      data.workload,
      data.motivation_level
    ], callback);
  },

  // Get assessment questions
  getQuestions: (callback) => {
    const sql = "SELECT * FROM questions";
    db.query(sql, callback);
  },

  // Get assessment history for a specific user
  getHistory: (user_id, callback) => {
    const sql = `
      SELECT
        assessment_id,
        assessment_date,
        burnout_score AS score,
        burnout_level AS level
      FROM burnout_assessments
      WHERE user_id = ?
      ORDER BY assessment_date ASC
    `;
    db.query(sql, [user_id], callback);
  }

};

module.exports = Assessment;