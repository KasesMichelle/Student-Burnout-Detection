function calculateBurnout({ study_hours, sleep_hours, stress_level, workload, motivation_level }) {
  const study = parseFloat(study_hours);
  const sleep = parseFloat(sleep_hours);
  const stress = parseInt(stress_level);
  const load = parseInt(workload);
  const motivation = parseInt(motivation_level);

  const base = (stress * 4) + (load * 3) + ((10 - motivation) * 2);
  const sleepPenalty = sleep < 6 ? (6 - sleep) * 8 : 0;
  const studyPenalty = study > 8 ? (study - 8) * 3 : 0;

  let score = base + sleepPenalty + studyPenalty;
  score = Math.min(100, Math.max(0, score));
  score = Math.round(score * 100) / 100;

  let level;
  if (score < 40) level = "Low";
  else if (score < 70) level = "Moderate";
  else level = "High";

  const recommendations = buildRecommendations({ study, sleep, stress, load, motivation, level });
  const recommendation = recommendations.map((r) => r.text).join(" ");

  return { score, level, recommendation, recommendations };
}

function buildRecommendations({ study, sleep, stress, load, motivation, level }) {
  const recs = [];

  if (sleep < 5) {
    recs.push({
      category: "sleep",
      title: "Repair your sleep first",
      text: `You slept ${sleep} hours. Aim for 7 to 9. Set a fixed lights-out time tonight, put your phone outside arm's reach, and keep the room dark and cool. Sleep debt drives every other burnout symptom, so fix this first.`,
    });
  } else if (sleep < 7) {
    recs.push({
      category: "sleep",
      title: "Extend your sleep window",
      text: `You slept ${sleep} hours, below the 7-hour baseline. Move your bedtime 30 minutes earlier this week. Avoid screens for the final 45 minutes and skip caffeine after 2 PM.`,
    });
  }

  if (stress >= 8) {
    recs.push({
      category: "breathing",
      title: "Box breathing, 5 minutes",
      text: "Your stress rating is high. Try box breathing now: inhale for 4 seconds, hold for 4, exhale for 4, hold for 4. Repeat for 5 minutes. This lowers heart rate within minutes. The Wellness page in this app runs a guided version.",
    });
    recs.push({
      category: "breathing",
      title: "Grounding technique 5-4-3-2-1",
      text: "When your mind races, name 5 things you see, 4 you feel, 3 you hear, 2 you smell, 1 you taste. This pulls attention out of the stress loop and back into the present.",
    });
  } else if (stress >= 6) {
    recs.push({
      category: "breathing",
      title: "Two-minute reset between tasks",
      text: "Your stress sits in the warning zone. Between study blocks, stand up, roll your shoulders, and take 10 slow breaths with a long exhale. Long exhales signal safety to your nervous system.",
    });
  }

  if (load >= 8) {
    recs.push({
      category: "workload",
      title: "Cut the task list",
      text: "Your workload rating is severe. Write every task down. Mark the three with real deadlines this week. Move everything else to next week. Talk to your lecturer about extensions where possible. Overload predicts burnout more than any other factor.",
    });
  } else if (load >= 6) {
    recs.push({
      category: "workload",
      title: "Timebox your day",
      text: "Give each task a fixed slot. Stop when the slot ends. Unfinished work rolls to tomorrow's first slot. Open-ended task lists create the feeling of never being done.",
    });
  }

  if (study > 10) {
    recs.push({
      category: "focus",
      title: "Long hours hurt your output",
      text: `You studied ${study} hours. Retention drops sharply after hour 6. Switch to the Pomodoro method: 25 minutes of focused work, 5-minute break, and a 30-minute break after four rounds. You cover more material in fewer hours.`,
    });
  } else if (study > 8) {
    recs.push({
      category: "focus",
      title: "Add real breaks",
      text: "Take a 15-minute break every 90 minutes. Leave the desk, stretch, walk outside if you can. Breaks consolidate memory. Skipping them wastes the study time before and after.",
    });
  }

  if (motivation <= 3) {
    recs.push({
      category: "motivation",
      title: "Shrink the first step",
      text: "Your motivation is low. This is a burnout symptom, not laziness. Pick one task and commit to 10 minutes of it. Starting is the hard part. Reward yourself after: a walk, a show, a call with a friend. Write one sentence about why you chose this course.",
    });
  } else if (motivation <= 5) {
    recs.push({
      category: "motivation",
      title: "Track small wins",
      text: "At the end of each day, write three things you completed, however small. Visible progress rebuilds motivation faster than pressure does.",
    });
  }

  if (level === "High") {
    recs.push({
      category: "support",
      title: "Book a counselling session",
      text: "Your score sits in the high-risk zone. Self-help works best alongside professional support. Use the Counsellor page in this app to book a free session with student wellness staff. Reaching out early shortens recovery time.",
    });
  } else if (level === "Moderate" && stress >= 7) {
    recs.push({
      category: "support",
      title: "Talk to someone this week",
      text: "Tell a friend, family member, or mentor how the semester feels. Naming stress out loud reduces its intensity. If it persists past two weeks, book a session through the Counsellor page.",
    });
  }

  if (recs.length === 0) {
    recs.push({
      category: "motivation",
      title: "Strong balance, protect it",
      text: "Your sleep, workload, and stress sit in healthy ranges. Keep your current routine. Check in weekly with a new assessment. Watch for early drift in sleep hours during exam periods.",
    });
  }

  return recs;
}

module.exports = { calculateBurnout };