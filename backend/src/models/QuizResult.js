const mongoose = require("mongoose");

const quizResultSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    topic: { type: String, required: true, trim: true },
    difficulty: { type: String, required: true, default: "medium" },
    questionType: { type: String, required: true, default: "mcq" },
    mode: {
      type: String,
      enum: ["practice", "exam"],
      default: "practice",
    },
    totalQuestions: { type: Number, required: true },
    correctAnswers: { type: Number, required: true },
    score: { type: Number, required: true },
    timeTaken: { type: Number, default: 0 },
    userAnswers: [
      {
        questionNumber: Number,
        question: String,
        userAnswer: String,
        correctAnswer: String,
        isCorrect: Boolean,
        explanation: String,
      },
    ],
    completedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("QuizResult", quizResultSchema);
