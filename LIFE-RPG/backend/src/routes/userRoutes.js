const express = require("express");
const { requireAuth } = require("../middleware/authMiddleware");
const { getDashboard, updateAvatar } = require("../controllers/userController");

const router = express.Router();

router.get("/dashboard", requireAuth, getDashboard);
router.put("/avatar", requireAuth, updateAvatar);

module.exports = router;

