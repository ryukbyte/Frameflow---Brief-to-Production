const express = require("express");
const router = express.Router();

const {
  sendMessage,
  getMessages,
} = require("../controllers/messageController");

const { protect } = require("../middleware/authMiddleware");

router.post("/:projectId", protect, sendMessage);
router.get("/:projectId", protect, getMessages);

module.exports = router;