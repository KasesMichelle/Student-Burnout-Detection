// Calculates a 0-100 burnout score from the 5 assessment inputs
function calculateBurnout({ study_hours, sleep_hours, stress_level, workload, motivation_level }) {
  const base = (stress_level * 4) + (workload * 3) + ((10 - motivation_level) * 2);

  const sleepPenalty = sleep_hours < 6 ? (6 - sleep_hours) * 8 : 0;
  const studyPenalty = study_hours > 8 ? (study_hours - 8) * 3 : 0;

  let score = base + sleepPenalty + studyPenalty;
  score = Math.min(100, Math.max(0, score));
  score = Math.round(score * 100) / 100; // 2 decimal places

  let level;
  if (score < 40) level = "Low";
  else if (score < 70) level = "Moderate";
  else level = "High";

  const recommendations = {
    Low: "Your habits look balanced. Keep maintaining a steady sleep schedule and regular breaks.",
    Moderate: "You're showing early signs of strain. Try to reduce daily study hours slightly and protect at least 7 hours of sleep.",
    High: "Reduce workload, improve your sleep schedule, and take regular breaks. Consider talking to a counsellor if this persists.",
  };

  return { score, level, recommendation: recommendations[level] };
}

module.exports = { calculateBurnout };
