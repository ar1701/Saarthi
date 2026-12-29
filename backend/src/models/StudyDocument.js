const mongoose = require("mongoose");

const studyDocumentSchema = new mongoose.Schema(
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
    originalName: {
      type: String,
      required: true,
    },
    mimeType: {
      type: String,
      required: true,
    },
    sizeBytes: {
      type: Number,
      default: 0,
    },
    pageCount: {
      type: Number,
      default: 1,
    },
    charCount: {
      type: Number,
      default: 0,
    },
    summary: {
      type: String,
      default: "",
    },
    // Store extracted text directly (capped to keep Mongo docs lean & serverless-friendly)
    extractedText: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("StudyDocument", studyDocumentSchema);
