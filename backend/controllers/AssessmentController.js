const Assessment = require("../models/AssessmentModel");

/**
 * BURNOUT SCORE CALCULATION
 * Based on Maslach Burnout Inventory (MBI) research
 *
 * Three dimensions:
 * 1. Emotional Exhaustion    (50% weight) — stress, workload, sleep
 * 2. Depersonalization       (20% weight) — study overload
 * 3. Personal Accomplishment (30% weight) — motivation (inverted)
 */
function calculateScore(data) {
  const sleep      = parseFloat(data.sleep_hours);
  const stress     = parseFloat(data.stress_level);
  const workload   = parseFloat(data.workload);
  const study      = parseFloat(data.study_hours);
  const motivation = parseFloat(data.motivation_level);

  // Dimension 1: Emotional Exhaustion (0-100)
  const sleepRisk    = Math.max(0, (8 - sleep) / 8) * 100;
  const stressRisk   = (stress / 10) * 100;
  const workloadRisk = (workload / 10) * 100;
  const exhaustion   = (sleepRisk * 0.4) + (stressRisk * 0.35) + (workloadRisk * 0.25);

  // Dimension 2: Depersonalization (0-100)
  const idealStudy        = 6;
  const studyOverload     = Math.max(0, study - idealStudy);
  const depersonalization = Math.min(100, (studyOverload / 6) * 100);

  // Dimension 3: Personal Accomplishment (0-100)
  const lowAccomplishment = ((10 - motivation) / 10) * 100;

  // Final Weighted Score
  const score = (exhaustion * 0.50) + (depersonalization * 0.20) + (lowAccomplishment * 0.30);

  return Math.round(Math.min(100, Math.max(0, score)));
}

/**
 * BURNOUT LEVEL THRESHOLDS
 * Low:      0  - 39
 * Moderate: 40 - 69
 * High:     70 - 100
 */
function getLevel(score) {
  if (score < 40) return "Low";
  if (score < 70) return "Moderate";
  return "High";
}

/**
 * PERSONALIZED RECOMMENDATIONS
 */
function getRecommendation(data, score) {
  const sleep      = parseFloat(data.sleep_hours);
  const stress     = parseFloat(data.stress_level);
  const workload   = parseFloat(data.workload);
  const study      = parseFloat(data.study_hours);
  const motivation = parseFloat(data.motivation_level);

  if (score >= 70) {
    if (sleep < 6)     return "You are severely sleep deprived. Prioritize getting 7-8 hours of sleep immediately.";
    if (stress >= 8)   return "Your stress levels are critically high. Consider speaking to a counselor or therapist.";
    if (workload >= 8) return "Your workload is overwhelming. Talk to your instructor or supervisor about reducing it.";
    return "You are at high risk of burnout. Take a break, reduce commitments, and seek support.";
  }

  if (score >= 40) {
    if (motivation <= 4) return "Your motivation is low. Try setting small daily goals and reward yourself for progress.";
    if (study > 8)       return "You are studying too many hours. Take regular breaks using the Pomodoro technique.";
    if (workload >= 6)   return "Your workload is moderate to high. Try prioritizing tasks and delegating where possible.";
    return "Moderate stress detected. Maintain a healthy routine with exercise, sleep, and social time.";
  }

  return "You are doing well! Keep maintaining your healthy study-life balance.";
}

// Get assessment questions
exports.getQuestions = (req, res) => {
  Assessment.getQuestions((err, results) => {
    if (err) return res.status(500).json(err);
    res.json(results);
  });
};

// Submit a new assessment
exports.submitAssessment = (req, res) => {
  const data = req.body;

  const score          = calculateScore(data);
  const level          = getLevel(score);
  const recommendation = getRecommendation(data, score);

  Assessment.saveAssessment(
    { user_id: data.user_id, score, level },
    (err, result) => {
      if (err) return res.status(500).json(err);

      const assessmentId = result.insertId;

      Assessment.saveResponses(
        {
          assessment_id:    assessmentId,
          study_hours:      data.study_hours,
          sleep_hours:      data.sleep_hours,
          stress_level:     data.stress_level,
          workload:         data.workload,
          motivation_level: data.motivation_level
        },
        (err2) => {
          if (err2) return res.status(500).json(err2);

          res.json({
            message: "Assessment saved successfully",
            score,
            level,
            recommendation
          });
        }
      );
    }
  );
};

// Get assessment history for a user
exports.getHistory = (req, res) => {
  const { user_id } = req.params;
  Assessment.getHistory(user_id, (err, results) => {
    if (err) return res.status(500).json(err);
    res.json(results);
  });
};