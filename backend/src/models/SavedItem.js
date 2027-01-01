const mongoose = require("mongoose");

const savedItemSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ["syllabus", "essay", "code", "study-plan", "ask", "doubt", "note-summary"],
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    content: {
      type: String,
      required: true,
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    tags: {
      type: [String],
      default: [],
    },
  },
  { timestamps: true }
);

savedItemSchema.index({ user: 1, createdAt: -1 });
savedItemSchema.index({ user: 1, type: 1, createdAt: -1 });

module.exports = mongoose.model("SavedItem", savedItemSchema);
