const QuizResult = require("../models/QuizResult");
const StudyDocument = require("../models/StudyDocument");
const {
  chatCompletion,
  parseJsonFromLLM,
  languageInstruction,
} = require("../services/openrouter");
const { selectRelevantChunks } = require("../services/documentParser");
const { awardActivity } = require("../services/gamification");

async function generateQuiz(req, res, next) {
  try {
    const {
      topic,
      difficulty = "medium",
      type = "mcq",
      count = 5,
      language = req.user.preferredLanguage || "English",
      documentId = null,
    } = req.body;

    const safeCount = Math.min(Math.max(Number(count) || 5, 1), 15);
    let sourceContext = "";
    let resolvedTopic = (topic || "").trim();

    if (documentId) {
      const doc = await StudyDocument.findOne({ _id: documentId, user: req.user._id });
      if (!doc) return res.status(404).json({ error: "Document not found." });
      resolvedTopic = resolvedTopic || doc.title;
      sourceContext = `\nBase the quiz questions directly on this study material:\n"""\n${selectRelevantChunks(
        doc.extractedText,
        resolvedTopic,
        10000
      )}\n"""`;
    }

    if (!resolvedTopic) {
      return res.status(400).json({ error: "Please provide a quiz topic or select notes." });
    }

    const raw = await chatCompletion({
      messages: [
        {
          role: "system",
          content: `You are Saarthi's quiz engine. Respond ONLY with valid JSON (no markdown fences, no extra prose). ${languageInstruction(language)}`,
        },
        {
          role: "user",
          content: `Generate a ${difficulty} difficulty quiz on "${resolvedTopic}" with exactly ${safeCount} ${type} questions.${sourceContext}

Return ONLY this JSON shape:
{
  "questions": [
    {
      "questionNumber": 1,
      "question": "Question text here?",
      "options": ["Option A text", "Option B text", "Option C text", "Option D text"],
      "correctAnswer": "A",
      "explanation": "Clear educational explanation."
    }
  ]
}
Rules:
- For MCQ, always provide exactly 4 options and set "correctAnswer" to "A", "B", "C", or "D".
- For True/False, provide ["True", "False"] and set "correctAnswer" to "A" or "B".
- Every question must test genuine understanding.`,
        },
      ],
      temperature: 0.4,
      maxTokens: 2800,
    });

    const parsed = parseJsonFromLLM(raw);
    if (!parsed?.questions || !Array.isArray(parsed.questions) || !parsed.questions.length) {
      return res.status(502).json({ error: "AI returned an invalid quiz format. Please try again." });
    }

    return res.json({
      quiz: parsed,
      topic: resolvedTopic,
      difficulty,
      type,
      count: parsed.questions.length,
    });
  } catch (err) {
    return next(err);
  }
}

async function submitQuiz(req, res, next) {
  try {
    const {
      topic,
      difficulty = "medium",
      type = "mcq",
      mode = "practice",
      answers = [],
      timeTaken = 0,
    } = req.body;

    if (!Array.isArray(answers) || !answers.length) {
      return res.status(400).json({ error: "No quiz answers provided." });
    }

    let correctAnswers = 0;
    const processed = answers.map((a, idx) => {
      const isCorrect =
        String(a.userAnswer || "").trim().toUpperCase() ===
        String(a.correctAnswer || "").trim().toUpperCase();
      if (isCorrect) correctAnswers += 1;
      return {
        questionNumber: idx + 1,
        question: a.question || "",
        userAnswer: a.userAnswer || "",
        correctAnswer: a.correctAnswer || "",
        isCorrect,
        explanation: a.explanation || "",
      };
    });

    const score = Math.round((correctAnswers / answers.length) * 100);
    const quizResult = await QuizResult.create({
      user: req.user._id,
      topic: topic || "General Quiz",
      difficulty,
      questionType: type,
      mode: mode === "exam" ? "exam" : "practice",
      totalQuestions: answers.length,
      correctAnswers,
      score,
      userAnswers: processed,
      timeTaken: Math.max(0, Number(timeTaken) || 0),
    });

    const xpBonus = 20 + Math.round((score / 100) * 30) + (mode === "exam" ? 10 : 0);
    const reward = await awardActivity(req.user, {
      xp: xpBonus,
      statKey: "quizzesCompleted",
    });

    return res.json({
      result: quizResult,
      reward,
    });
  } catch (err) {
    return next(err);
  }
}

async function getQuizHistory(req, res, next) {
  try {
    const quizResults = await QuizResult.find({ user: req.user._id })
      .sort({ completedAt: -1 })
      .limit(25)
      .lean();
    return res.json({ quizResults });
  } catch (err) {
    return next(err);
  }
}

module.exports = { generateQuiz, submitQuiz, getQuizHistory };
