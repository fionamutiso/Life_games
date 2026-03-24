const { z } = require("zod");
const { Notification } = require("../models/Notification");
const { Task } = require("../models/Task");
const { toDayKey } = require("../utils/date");

async function listNotifications(req, res, next) {
  try {
    const limit = Math.min(100, Number(req.query.limit || 50));
    const notifications = await Notification.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(limit);

    res.json({ notifications });
  } catch (err) {
    next(err);
  }
}

const MarkReadSchema = z.object({
  ids: z.array(z.string().min(1)).min(1),
});

async function markRead(req, res, next) {
  try {
    const input = MarkReadSchema.parse(req.body);
    await Notification.updateMany(
      { userId: req.user._id, _id: { $in: input.ids } },
      { $set: { readAt: new Date() } }
    );
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
}

// Lightweight reminder generator for in-app notifications:
// Returns tasks due soon that haven't been notified within this call.
async function dueSoon(req, res, next) {
  try {
    const now = new Date();
    const horizonMinutes = Math.min(24 * 60, Number(req.query.horizonMinutes || 120));
    const horizon = new Date(now.getTime() + horizonMinutes * 60 * 1000);
    const today = toDayKey(now);

    const tasks = await Task.find({
      userId: req.user._id,
      isCompleted: false,
      dueAt: { $ne: null, $lte: horizon, $gte: now },
      $or: [{ questType: "longterm" }, { questType: "daily", dayKey: today }],
    }).sort({ dueAt: 1 });

    const reminders = tasks
      .map((t) => {
        const mins = t.reminderMinutesBefore;
        if (mins === null || mins === undefined) return null;
        const reminderAt = new Date(new Date(t.dueAt).getTime() - mins * 60 * 1000);
        if (reminderAt <= now) {
          return {
            taskId: t._id,
            title: `Reminder: ${t.title}`,
            body: `Due at ${new Date(t.dueAt).toLocaleTimeString()}.`,
            dueAt: t.dueAt,
          };
        }
        return null;
      })
      .filter(Boolean);

    res.json({ reminders, now: now.toISOString() });
  } catch (err) {
    next(err);
  }
}

module.exports = { listNotifications, markRead, dueSoon };

