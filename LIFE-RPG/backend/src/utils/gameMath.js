function xpToNextLevel(level) {
  // Progressive curve: next level requires more XP.
  // L1->L2: 100, L2->L3: 140, grows smoothly.
  return Math.floor(80 + level * level * 20);
}

function computeLevelFromTotalXp(totalXp) {
  let level = 1;
  let remaining = Math.max(0, totalXp);
  while (remaining >= xpToNextLevel(level)) {
    remaining -= xpToNextLevel(level);
    level += 1;
  }
  const next = xpToNextLevel(level);
  const progress = next === 0 ? 0 : Math.min(1, remaining / next);
  return { level, levelXp: remaining, nextLevelXp: next, progress };
}

function difficultyToXp(difficulty) {
  if (difficulty === "easy") return 20;
  if (difficulty === "medium") return 40;
  return 70; // hard
}

module.exports = { xpToNextLevel, computeLevelFromTotalXp, difficultyToXp };

