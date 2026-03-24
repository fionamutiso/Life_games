const mongoose = require("mongoose");

const NotificationSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    type: {
      type: String,
      enum: ["reminder", "dailyReset", "achievement", "levelUp"],
      required: true,
    },
    title: { type: String, required: true },
    body: { type: String, default: "" },
    createdAt: { type: Date, default: Date.now },
    readAt: { type: Date, default: null },
    meta: { type: Object, default: {} },
  },
  { timestamps: false }
);

NotificationSchema.index({ userId: 1, createdAt: -1 });

const Notification = mongoose.model("Notification", NotificationSchema);

module.exports = { Notification };

