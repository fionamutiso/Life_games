const ACHIEVEMENTS = [
  { id: "streak_3", title: "Blush Streak", description: "3-day streak", icon: "🌸", rule: (u) => u.streakCount >= 3 },
  { id: "streak_7", title: "Ribbon Routine", description: "7-day streak", icon: "🎀", rule: (u) => u.streakCount >= 7 },
  { id: "streak_14", title: "Velvet Consistency", description: "14-day streak", icon: "🕯️", rule: (u) => u.streakCount >= 14 },
  { id: "tasks_10", title: "Questling", description: "Complete 10 quests", icon: "🗡️", rule: (u) => u.tasksCompleted >= 10 },
  { id: "tasks_50", title: "Hero of Habits", description: "Complete 50 quests", icon: "🏹", rule: (u) => u.tasksCompleted >= 50 },
  { id: "level_5", title: "Level 5 Glow", description: "Reach level 5", icon: "✨", rule: (u) => u.level >= 5 },
  { id: "level_10", title: "Level 10 Aura", description: "Reach level 10", icon: "💎", rule: (u) => u.level >= 10 }
];

function computeNewUnlocks(user) {
  const unlocked = new Set(user.achievementsUnlocked || []);
  const newlyUnlocked = [];
  for (const a of ACHIEVEMENTS) {
    if (!unlocked.has(a.id) && a.rule(user)) newlyUnlocked.push(a);
  }
  return newlyUnlocked;
}

function avatarUnlocksForUser(user) {
  const themes = new Set(user.avatar?.unlockedThemes || ["rose"]);
  if (user.level >= 3) themes.add("lavender");
  if (user.level >= 6) themes.add("mint");
  if (user.level >= 10) themes.add("midnight");
  return Array.from(themes);
}

module.exports = { ACHIEVEMENTS, computeNewUnlocks, avatarUnlocksForUser };

