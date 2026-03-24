const { z } = require("zod");
const { Task } = require("../models/Task");
const { User } = require("../models/User");
const { Notification } = require("../models/Notification");
const { difficultyToXp, computeLevelFromTotalXp } = require("../utils/gameMath");
const { computeNewUnlocks, avatarUnlocksForUser } = require("../utils/achievements");
const { toDayKey, parseDayKey, addDays } = require("../utils/date");

const CreateTaskSchema = z.object({
  title: z.string().min(1).max(120),
  notes: z.string().max(1000).optional(),
  difficulty: z.enum(["easy", "medium", "hard"]).default("easy"),
  questType: z.enum(["daily", "longterm"]).default("daily"),
  dueAt: z.string().datetime().optional().nullable(),
  reminderMinutesBefore: z.number().int().min(0).max(24 * 60).optional().nullable(),
});

async function listTasks(req, res, next) {
  try {
    const today = toDayKey(new Date());
    const tasks = await Task.find({
      userId: req.user._id,
      $or: [{ questType: "longterm" }, { questType: "daily", dayKey: today }],
    }).sort({ createdAt: -1 });
    res.json({ tasks, today });
  } catch (err) {
    next(err);
  }
}

async function createTask(req, res, next) {
  try {
    const input = CreateTaskSchema.parse(req.body);
    const xpReward = difficultyToXp(input.difficulty);
    const dayKey = input.questType === "daily" ? toDayKey(new Date()) : null;

    const task = await Task.create({
      userId: req.user._id,
      title: input.title,
      notes: input.notes || "",
      difficulty: input.difficulty,
      questType: input.questType,
      xpReward,
      dueAt: input.dueAt ? new Date(input.dueAt) : null,
      reminderMinutesBefore: input.reminderMinutesBefore ?? null,
      dayKey,
    });
    res.status(201).json({ task });
  } catch (err) {
    next(err);
  }
}

const UpdateTaskSchema = z.object({
  title: z.string().min(1).max(120).optional(),
  notes: z.string().max(1000).optional(),
  difficulty: z.enum(["easy", "medium", "hard"]).optional(),
  questType: z.enum(["daily", "longterm"]).optional(),
  dueAt: z.string().datetime().optional().nullable(),
  reminderMinutesBefore: z.number().int().min(0).max(24 * 60).optional().nullable(),
});

async function updateTask(req, res, next) {
  try {
    const input = UpdateTaskSchema.parse(req.body);
    const task = await Task.findOne({ _id: req.params.id, userId: req.user._id });
    if (!task) return res.status(404).json({ message: "Task not found" });
    if (task.isCompleted) return res.status(400).json({ message: "Completed tasks can't be edited" });

    if (input.title !== undefined) task.title = input.title;
    if (input.notes !== undefined) task.notes = input.notes;
    if (input.difficulty !== undefined) {
      task.difficulty = input.difficulty;
      task.xpReward = difficultyToXp(input.difficulty);
    }
    if (input.questType !== undefined) {
      task.questType = input.questType;
      task.dayKey = input.questType === "daily" ? toDayKey(new Date()) : null;
    }
    if (input.dueAt !== undefined) task.dueAt = input.dueAt ? new Date(input.dueAt) : null;
    if (input.reminderMinutesBefore !== undefined) task.reminderMinutesBefore = input.reminderMinutesBefore;

    await task.save();
    res.json({ task });
  } catch (err) {
    next(err);
  }
}

async function deleteTask(req, res, next) {
  try {
    const task = await Task.findOne({ _id: req.params.id, userId: req.user._id });
    if (!task) return res.status(404).json({ message: "Task not found" });
    await task.deleteOne();
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
}

function isYesterdayOrToday(prevDayKey, todayKey) {
  if (!prevDayKey) return false;
  if (prevDayKey === todayKey) return true;
  const prev = parseDayKey(prevDayKey);
  const yesterday = toDayKey(addDays(parseDayKey(todayKey), -1));
  return prevDayKey === yesterday;
}

async function completeTask(req, res, next) {
  try {
    const task = await Task.findOne({ _id: req.params.id, userId: req.user._id });
    if (!task) return res.status(404).json({ message: "Task not found" });
    if (task.isCompleted) return res.status(400).json({ message: "Already completed" });

    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: "User not found" });

    task.isCompleted = true;
    task.completedAt = new Date();
    await task.save();

    // XP / Level
    const beforeLevel = user.level;
    user.totalXp += task.xpReward;
    user.tasksCompleted += 1;
    const { level, levelXp, nextLevelXp } = computeLevelFromTotalXp(user.totalXp);
    user.level = level;
    user.levelXp = levelXp;
    user.nextLevelXp = nextLevelXp;

    // Streak: counts if at least one completion each day
    const todayKey = toDayKey(new Date());
    if (!user.lastStreakDate) {
      user.streakCount = 1;
      user.lastStreakDate = todayKey;
    } else if (user.lastStreakDate === todayKey) {
      // already counted today; keep streakCount
    } else if (isYesterdayOrToday(user.lastStreakDate, todayKey)) {
      const yesterdayKey = toDayKey(addDays(new Date(), -1));
      if (user.lastStreakDate === yesterdayKey) user.streakCount += 1;
      user.lastStreakDate = todayKey;
    } else {
      user.streakCount = 1;
      user.lastStreakDate = todayKey;
    }

    // Avatar unlocks
    user.avatar.unlockedThemes = avatarUnlocksForUser(user);

    // Achievements
    const newlyUnlocked = computeNewUnlocks(user);
    if (newlyUnlocked.length) {
      user.achievementsUnlocked = Array.from(new Set([...(user.achievementsUnlocked || []), ...newlyUnlocked.map((a) => a.id)]));
    }

    await user.save();

    // Notifications
    if (user.level > beforeLevel) {
      await Notification.create({
        userId: user._id,
        type: "levelUp",
        title: `Level Up! You reached Level ${user.level}`,
        body: "New powers? New vibes. Keep going.",
        meta: { from: beforeLevel, to: user.level },
      });
    }
    for (const a of newlyUnlocked) {
      await Notification.create({
        userId: user._id,
        type: "achievement",
        title: `Achievement unlocked: ${a.title}`,
        body: a.description,
        meta: { achievementId: a.id },
      });
    }

    res.json({
      task,
      user: {
        totalXp: user.totalXp,
        level: user.level,
        levelXp: user.levelXp,
        nextLevelXp: user.nextLevelXp,
        streakCount: user.streakCount,
        lastStreakDate: user.lastStreakDate,
        tasksCompleted: user.tasksCompleted,
        achievementsUnlocked: user.achievementsUnlocked,
        avatar: user.avatar,
      },
      newlyUnlocked,
      leveledUp: user.level > beforeLevel,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { listTasks, createTask, updateTask, deleteTask, completeTask };

