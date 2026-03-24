const express = require("express");
const { requireAuth } = require("../middleware/authMiddleware");
const { listNotifications, markRead, dueSoon } = require("../controllers/notificationController");

const router = express.Router();

router.get("/", requireAuth, listNotifications);
router.post("/read", requireAuth, markRead);
router.get("/due-soon", requireAuth, dueSoon);

module.exports = router;

