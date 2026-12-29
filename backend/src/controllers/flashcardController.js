const FlashcardDeck = require("../models/FlashcardDeck");
const StudyDocument = require("../models/StudyDocument");
const {
  chatCompletion,
  parseJsonFromLLM,
  languageInstruction,
} = require("../services/openrouter");
const { selectRelevantChunks } = require("../services/documentParser");
const { awardActivity } = require("../services/gamification");

async function listDecks(req, res, next) {
  try {
    const decks = await FlashcardDeck.find({ user: req.user._id })
      .sort({ updatedAt: -1 })
      .lean();

    const now = Date.now();
    const enriched = decks.map((deck) => ({
      ...deck,
      cardCount: deck.cards.length,
      dueCount: deck.cards.filter((c) => new Date(c.dueDate).getTime() <= now).length,
    }));

    return res.json({ decks: enriched });
  } catch (err) {
    return next(err);
  }
}

async function getDeck(req, res, next) {
  try {
    const deck = await FlashcardDeck.findOne({ _id: req.params.id, user: req.user._id });
    if (!deck) return res.status(404).json({ error: "Flashcard deck not found." });
    return res.json({ deck });
  } catch (err) {
    return next(err);
  }
}

async function generateDeck(req, res, next) {
  try {
    const {
      topic,
      subject = "General",
      count = 8,
      language = req.user.preferredLanguage || "English",
      documentId = null,
    } = req.body;

    const safeCount = Math.min(Math.max(Number(count) || 8, 2), 20);
    let sourceContext = "";
    let resolvedTopic = (topic || "").trim();

    if (documentId) {
      const doc = await StudyDocument.findOne({ _id: documentId, user: req.user._id });
      if (!doc) return res.status(404).json({ error: "Document not found." });
      resolvedTopic = resolvedTopic || doc.title;
      sourceContext = `\nBase the flashcards on this study material:\n"""\n${selectRelevantChunks(
        doc.extractedText,
        resolvedTopic,
        10000
      )}\n"""`;
    }

    if (!resolvedTopic) {
      return res.status(400).json({ error: "Please provide a topic or select notes." });
    }

    const raw = await chatCompletion({
      messages: [
        {
          role: "system",
          content: `You are Saarthi's spaced-repetition flashcard generator. Respond ONLY with valid JSON. ${languageInstruction(language)}`,
        },
        {
          role: "user",
          content: `Create exactly ${safeCount} high-yield flashcards for subject "${subject}" on "${resolvedTopic}".${sourceContext}

Return ONLY this JSON shape:
{
  "title": "Concise Deck Title",
  "cards": [
    {
      "question": "Clear conceptual question",
      "answer": "Concise, accurate answer",
      "hint": "Optional short memory clue"
    }
  ]
}`,
        },
      ],
      temperature: 0.4,
      maxTokens: 2500,
    });

    const parsed = parseJsonFromLLM(raw);
    if (!parsed?.cards || !Array.isArray(parsed.cards) || !parsed.cards.length) {
      return res.status(502).json({ error: "AI returned invalid flashcards. Please try again." });
    }

    const deck = await FlashcardDeck.create({
      user: req.user._id,
      title: parsed.title || `${resolvedTopic} Flashcards`,
      subject,
      topic: resolvedTopic,
      language,
      cards: parsed.cards.map((c) => ({
        question: c.question,
        answer: c.answer,
        hint: c.hint || "",
        dueDate: new Date(),
      })),
    });

    const reward = await awardActivity(req.user, { xp: 15 });
    return res.status(201).json({ deck, reward });
  } catch (err) {
    return next(err);
  }
}

// SM-2-lite review rating: "again" | "hard" | "good" | "easy"
async function reviewCard(req, res, next) {
  try {
    const { deckId, cardId } = req.params;
    const { rating = "good" } = req.body;

    const deck = await FlashcardDeck.findOne({ _id: deckId, user: req.user._id });
    if (!deck) return res.status(404).json({ error: "Deck not found." });

    const card = deck.cards.id(cardId);
    if (!card) return res.status(404).json({ error: "Card not found." });

    let { intervalDays, easeFactor, repetitions } = card;

    if (rating === "again") {
      repetitions = 0;
      intervalDays = 0;
      easeFactor = Math.max(1.3, easeFactor - 0.2);
    } else if (rating === "hard") {
      repetitions += 1;
      intervalDays = Math.max(1, Math.round((intervalDays || 1) * 1.2));
      easeFactor = Math.max(1.3, easeFactor - 0.1);
    } else if (rating === "easy") {
      repetitions += 1;
      intervalDays = intervalDays === 0 ? 4 : Math.round(intervalDays * easeFactor * 1.3);
      easeFactor = Math.min(3.0, easeFactor + 0.15);
    } else {
      // "good"
      repetitions += 1;
      if (repetitions === 1) intervalDays = 1;
      else if (repetitions === 2) intervalDays = 3;
      else intervalDays = Math.round(intervalDays * easeFactor);
    }

    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + intervalDays);

    card.intervalDays = intervalDays;
    card.easeFactor = easeFactor;
    card.repetitions = repetitions;
    card.dueDate = dueDate;
    card.lastReviewedAt = new Date();

    await deck.save();
    const reward = await awardActivity(req.user, { xp: 3, statKey: "flashcardsReviewed" });

    return res.json({ card, reward });
  } catch (err) {
    return next(err);
  }
}

async function deleteDeck(req, res, next) {
  try {
    const deleted = await FlashcardDeck.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });
    if (!deleted) return res.status(404).json({ error: "Deck not found." });
    return res.json({ success: true });
  } catch (err) {
    return next(err);
  }
}

module.exports = { listDecks, getDeck, generateDeck, reviewCard, deleteDeck };
