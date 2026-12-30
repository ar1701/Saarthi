const QuizResult = require("../models/QuizResult");
const FlashcardDeck = require("../models/FlashcardDeck");
const ChatThread = require("../models/ChatThread");
const SavedItem = require("../models/SavedItem");
const StudyDocument = require("../models/StudyDocument");

function resolveDateKey(value) {
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return value;
  }
  return new Date().toISOString().slice(0, 10);
}

async function getDashboard(req, res, next) {
  try {
    const userId = req.user._id;
    const now = Date.now();
    const todayKey = resolveDateKey(req.query.dateKey);
    const isMissionAcceptedToday = req.user.dailyMission?.dateKey === todayKey;

    const [quizzes, decks, threads, savedCount, docsCount] = await Promise.all([
      QuizResult.find({ user: userId }).sort({ completedAt: -1 }).limit(30).lean(),
      FlashcardDeck.find({ user: userId }).lean(),
      ChatThread.find({ user: userId })
        .select("title updatedAt messages")
        .sort({ updatedAt: -1 })
        .limit(5)
        .lean(),
      SavedItem.countDocuments({ user: userId }),
      StudyDocument.countDocuments({ user: userId }),
    ]);

    const totalCards = decks.reduce((sum, d) => sum + (d.cards?.length || 0), 0);
    const dueCards = decks.reduce(
      (sum, d) => sum + (d.cards || []).filter((c) => new Date(c.dueDate).getTime() <= now).length,
      0
    );

    const avgQuizScore = quizzes.length
      ? Math.round(quizzes.reduce((s, q) => s + q.score, 0) / quizzes.length)
      : 0;

    // Identify weak topics (avg score < 75%, case-insensitive grouping)
    const topicMap = new Map();
    for (const q of quizzes) {
      const rawTopic = (q.topic || "General").trim().replace(/\s+/g, " ");
      const key = rawTopic.toLowerCase();
      if (!topicMap.has(key)) {
        topicMap.set(key, { topic: rawTopic, totalScore: 0, attempts: 0 });
      }
      const entry = topicMap.get(key);
      if (entry.topic === entry.topic.toLowerCase() && rawTopic !== rawTopic.toLowerCase()) {
        entry.topic = rawTopic;
      }
      entry.totalScore += q.score;
      entry.attempts += 1;
    }

    const weakTopics = Array.from(topicMap.values())
      .map((t) => ({
        topic: t.topic,
        avgScore: Math.round(t.totalScore / t.attempts),
        attempts: t.attempts,
      }))
      .filter((t) => t.avgScore < 75)
      .sort((a, b) => a.avgScore - b.avgScore)
      .slice(0, 5);

    const quizTrend = quizzes
      .slice(0, 10)
      .reverse()
      .map((q) => ({
        id: q._id,
        topic: q.topic,
        score: q.score,
        mode: q.mode,
        date: q.completedAt,
      }));

    return res.json({
      user: req.user.toSafeObject(),
      overview: {
        avgQuizScore,
        quizzesTaken: quizzes.length,
        flashcardDecks: decks.length,
        totalCards,
        dueCards,
        savedItems: savedCount,
        documentsUploaded: docsCount,
      },
      weakTopics,
      quizTrend,
      dailyMission: {
        dateKey: todayKey,
        accepted: isMissionAcceptedToday,
        acceptedAt: isMissionAcceptedToday ? req.user.dailyMission.acceptedAt : null,
      },
      recentChats: threads.map((t) => ({
        _id: t._id,
        title: t.title,
        messageCount: t.messages?.length || 0,
        updatedAt: t.updatedAt,
      })),
    });
  } catch (err) {
    return next(err);
  }
}

async function acceptDailyMission(req, res, next) {
  try {
    const todayKey = resolveDateKey(req.body?.dateKey);
    const alreadyAccepted = req.user.dailyMission?.dateKey === todayKey;

    if (!alreadyAccepted) {
      req.user.dailyMission = {
        dateKey: todayKey,
        acceptedAt: new Date(),
      };
      await req.user.save();
    }

    return res.json({
      dailyMission: {
        dateKey: todayKey,
        accepted: true,
        acceptedAt: req.user.dailyMission.acceptedAt,
      },
      alreadyAccepted,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = { getDashboard, acceptDailyMission };
