const express = require("express");
const chatController = require("../controllers/chatController");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

router.use(requireAuth);

router.get("/threads", chatController.listThreads);
router.get("/threads/:id", chatController.getThread);
router.delete("/threads/:id", chatController.deleteThread);
router.post("/stream", chatController.streamMessage);

module.exports = router;
