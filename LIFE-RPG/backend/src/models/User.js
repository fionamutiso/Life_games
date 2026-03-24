const mongoose = require("mongoose");

const AvatarSchema = new mongoose.Schema(
  {
    theme: { type: String, default: "rose" }, // rose, lavender, mint, midnight
    accent: { type: String, default: "#ff6fae" },
    badgeFrame: { type: String, default: "none" }, // none, silver, gold
    unlockedThemes: { type: [String], default: ["rose"] },
  },
  { _id: false }
);

const UserSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    username: { type: String, required: true, trim: true },
    passwordHash: { type: String, required: true },

    totalXp: { type: Number, default: 0 },
    level: { type: Number, default: 1 },
    levelXp: { type: Number, default: 0 },
    nextLevelXp: { type: Number, default: 100 },

    streakCount: { type: Number, default: 0 },
    lastStreakDate: { type: String, default: null }, // YYYY-MM-DD in user's local-ish (server) date

    tasksCompleted: { type: Number, default: 0 },
    achievementsUnlocked: { type: [String], default: [] },

    avatar: { type: AvatarSchema, default: () => ({}) },

    settings: {
      timezoneOffsetMinutes: { type: Number, default: 0 }, // client provides
      remindersEnabled: { type: Boolean, default: true },
    },
  },
  { timestamps: true }
);

const User = mongoose.model("User", UserSchema);

module.exports = { User };

