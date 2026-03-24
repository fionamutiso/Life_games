const cron = require("node-cron");
const { Task } = require("../models/Task");
const { Notification } = require("../models/Notification");
const { toDayKey } = require("./date");

function startSchedulers() {
  // Daily reset at 00:05 server time.
  cron.schedule("5 0 * * *", async () => {
    try {
      const today = toDayKey(new Date());

      // For daily tasks: assign today's dayKey to any incomplete daily tasks
      // and create a "daily reset" notification for users who have daily quests.
      const dailyUsers = await Task.distinct("userId", { questType: "daily" });

      await Task.updateMany(
        { questType: "daily", isCompleted: false },
        { $set: { dayKey: today } }
      );

      if (dailyUsers.length) {
        await Notification.insertMany(
          dailyUsers.map((userId) => ({
            userId,
            type: "dailyReset",
            title: "Daily quests refreshed",
            body: "A new day, a new run. Choose your quests.",
            createdAt: new Date(),
            readAt: null,
            meta: { dayKey: today },
          }))
        );
      }
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error("Daily reset scheduler failed:", err);
    }
  });
}

module.exports = { startSchedulers };

