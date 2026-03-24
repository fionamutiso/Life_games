const { z } = require("zod");
const { User } = require("../models/User");
const { Task } = require("../models/Task");
const { ACHIEVEMENTS } = require("../utils/achievements");
const { toDayKey } = require("../utils/date");

async function getDashboard(req, res, next) {
  try {
    const user = await User.findById(req.user._id).select("-passwordHash");
    const today = toDayKey(new Date());

    const activeTasks = await Task.find({
      userId: user._id,
      isCompleted: false,
      $or: [{ questType: "longterm" }, { questType: "daily", dayKey: today }],
    })
      .sort({ createdAt: -1 })
      .limit(25);

    res.json({
      user,
      today,
      activeTasks,
      achievementsCatalog: ACHIEVEMENTS,
    });
  } catch (err) {
    next(err);
  }
}

const UpdateAvatarSchema = z.object({
  theme: z.string().min(1).optional(),
  accent: z.string().min(1).optional(),
  badgeFrame: z.string().min(1).optional(),
});

async function updateAvatar(req, res, next) {
  try {
    const input = UpdateAvatarSchema.parse(req.body);
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: "User not found" });

    if (input.theme) {
      const unlocked = new Set(user.avatar.unlockedThemes || []);
      if (!unlocked.has(input.theme)) {
        return res.status(400).json({ message: "Theme not unlocked yet" });
      }
      user.avatar.theme = input.theme;
    }
    if (input.accent) user.avatar.accent = input.accent;
    if (input.badgeFrame) user.avatar.badgeFrame = input.badgeFrame;
    await user.save();

    res.json({ avatar: user.avatar });
  } catch (err) {
    next(err);
  }
}

module.exports = { getDashboard, updateAvatar };

