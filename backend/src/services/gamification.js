const BADGE_RULES = [
  { id: "first_steps", label: "First Steps", condition: (u) => u.xp >= 10 },
  { id: "curious_mind", label: "Curious Mind", condition: (u) => u.stats.chatsSent >= 5 },
  { id: "doubt_crusher", label: "Doubt Crusher", condition: (u) => u.stats.doubtsSolved >= 3 },
  { id: "quiz_starter", label: "Quiz Starter", condition: (u) => u.stats.quizzesCompleted >= 1 },
  { id: "quiz_master", label: "Quiz Master", condition: (u) => u.stats.quizzesCompleted >= 5 },
  { id: "memory_builder", label: "Memory Builder", condition: (u) => u.stats.flashcardsReviewed >= 10 },
  { id: "note_scholar", label: "Note Scholar", condition: (u) => u.stats.notesUploaded >= 1 },
  { id: "streak_3", label: "3-Day Streak", condition: (u) => u.streak >= 3 },
  { id: "streak_7", label: "7-Day Streak", condition: (u) => u.streak >= 7 },
  { id: "xp_500", label: "Rising Scholar", condition: (u) => u.xp >= 500 },
  { id: "xp_1000", label: "Saarthi Champion", condition: (u) => u.xp >= 1000 },
];

function startOfUtcDay(date) {
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
}

async function awardActivity(user, { xp = 0, statKey = null } = {}) {
  const now = new Date();
  const todayUtc = startOfUtcDay(now);

  if (!user.lastStudyDate) {
    user.streak = 1;
  } else {
    const lastUtc = startOfUtcDay(new Date(user.lastStudyDate));
    const diffDays = Math.round((todayUtc - lastUtc) / (24 * 60 * 60 * 1000));
    if (diffDays === 1) {
      user.streak = (user.streak || 0) + 1;
    } else if (diffDays > 1) {
      user.streak = 1;
    }
  }

  if (user.streak > (user.longestStreak || 0)) {
    user.longestStreak = user.streak;
  }

  user.lastStudyDate = now;
  user.xp = (user.xp || 0) + xp;

  if (statKey && user.stats && typeof user.stats[statKey] === "number") {
    user.stats[statKey] += 1;
  }

  const earned = new Set(user.badges || []);
  const newlyUnlocked = [];
  for (const rule of BADGE_RULES) {
    if (!earned.has(rule.label) && rule.condition(user)) {
      earned.add(rule.label);
      newlyUnlocked.push(rule.label);
    }
  }
  user.badges = Array.from(earned);

  await user.save();
  return {
    xpAwarded: xp,
    xp: user.xp,
    streak: user.streak,
    newlyUnlocked,
  };
}

module.exports = { awardActivity, BADGE_RULES };
