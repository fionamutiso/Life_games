const express = require("express");
const { requireAuth } = require("../middleware/authMiddleware");
const {
  listTasks,
  createTask,
  updateTask,
  deleteTask,
  completeTask,
} = require("../controllers/taskController");

const router = express.Router();

router.get("/", requireAuth, listTasks);
router.post("/", requireAuth, createTask);
router.put("/:id", requireAuth, updateTask);
router.delete("/:id", requireAuth, deleteTask);
router.post("/:id/complete", requireAuth, completeTask);

module.exports = router;

