const mongoose = require("mongoose");

const cardSchema = new mongoose.Schema(
  {
    question: { type: String, required: true },
    answer: { type: String, required: true },
    hint: { type: String, default: "" },
    // SM-2-lite spaced repetition fields
    intervalDays: { type: Number, default: 0 },
    easeFactor: { type: Number, default: 2.5 },
    repetitions: { type: Number, default: 0 },
    dueDate: { type: Date, default: Date.now },
    lastReviewedAt: { type: Date, default: null },
  },
  { _id: true }
);

const flashcardDeckSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    subject: {
      type: String,
      default: "General",
      trim: true,
    },
    topic: {
      type: String,
      required: true,
      trim: true,
    },
    language: {
      type: String,
      default: "English",
    },
    cards: {
      type: [cardSchema],
      default: [],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("FlashcardDeck", flashcardDeckSchema);
