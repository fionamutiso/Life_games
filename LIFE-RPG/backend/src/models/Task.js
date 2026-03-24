const mongoose = require("mongoose");

const TaskSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },

    title: { type: String, required: true, trim: true },
    notes: { type: String, default: "" },
    difficulty: { type: String, enum: ["easy", "medium", "hard"], default: "easy" },
    questType: { type: String, enum: ["daily", "longterm"], default: "daily" },

    xpReward: { type: Number, default: 20 },

    dueAt: { type: Date, default: null },
    reminderMinutesBefore: { type: Number, default: null }, // e.g. 30

    completedAt: { type: Date, default: null },
    isCompleted: { type: Boolean, default: false },

    // For daily quests: resets each day
    dayKey: { type: String, default: null }, // YYYY-MM-DD
  },
  { timestamps: true }
);

TaskSchema.index({ userId: 1, isCompleted: 1, questType: 1 });

const Task = mongoose.model("Task", TaskSchema);

module.exports = { Task };

