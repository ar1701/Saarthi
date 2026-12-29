const express = require("express");
const quizController = require("../controllers/quizController");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

router.use(requireAuth);

router.post("/generate", quizController.generateQuiz);
router.post("/submit", quizController.submitQuiz);
router.get("/history", quizController.getQuizHistory);

module.exports = router;
