require("dotenv").config();
const bcrypt = require("bcryptjs");
const { connectDb } = require("../config/db");
const { User } = require("../models/User");
const { Task } = require("../models/Task");
const { computeLevelFromTotalXp } = require("./gameMath");
const { toDayKey } = require("./date");

async function run() {
  await connectDb();

  const email = "demo@liferpg.app";
  const existing = await User.findOne({ email });
  if (existing) {
    // eslint-disable-next-line no-console
    console.log("Demo user already exists:", email);
    process.exit(0);
  }

  const passwordHash = await bcrypt.hash("Password123!", 12);
  const { level, levelXp, nextLevelXp } = computeLevelFromTotalXp(180);

  const user = await User.create({
    email,
    username: "DemoHero",
    passwordHash,
    totalXp: 180,
    level,
    levelXp,
    nextLevelXp,
    streakCount: 2,
    lastStreakDate: toDayKey(new Date()),
    tasksCompleted: 8,
    achievementsUnlocked: ["streak_3"],
    avatar: {
      theme: "rose",
      accent: "#ff6fae",
      badgeFrame: "silver",
      unlockedThemes: ["rose", "lavender"],
    },
  });

  const today = toDayKey(new Date());
  await Task.insertMany([
    {
      userId: user._id,
      title: "Drink water (1 bottle)",
      notes: "Tiny quest, big impact.",
      difficulty: "easy",
      questType: "daily",
      xpReward: 20,
      dayKey: today,
    },
    {
      userId: user._id,
      title: "10-minute stretch",
      difficulty: "easy",
      questType: "daily",
      xpReward: 20,
      dayKey: today,
    },
    {
      userId: user._id,
      title: "Deep work: 45 minutes",
      difficulty: "hard",
      questType: "longterm",
      xpReward: 70,
      dueAt: new Date(Date.now() + 3 * 60 * 60 * 1000),
      reminderMinutesBefore: 30,
    },
  ]);

  // eslint-disable-next-line no-console
  console.log("Seeded demo user:");
  // eslint-disable-next-line no-console
  console.log("Email:", email);
  // eslint-disable-next-line no-console
  console.log("Password:", "Password123!");

  process.exit(0);
}

run().catch((err) => {
  // eslint-disable-next-line no-console
  console.error(err);
  process.exit(1);
});

