const StudyDocument = require("../models/StudyDocument");
const SavedItem = require("../models/SavedItem");
const { extractTextFromBuffer, selectRelevantChunks } = require("../services/documentParser");
const { chatCompletion, languageInstruction } = require("../services/openrouter");
const { awardActivity } = require("../services/gamification");

async function listDocuments(req, res, next) {
  try {
    const docs = await StudyDocument.find({ user: req.user._id })
      .select("-extractedText")
      .sort({ createdAt: -1 })
      .lean();
    return res.json({ documents: docs });
  } catch (err) {
    return next(err);
  }
}

async function uploadDocument(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "Please upload a PDF, TXT, or Markdown file." });
    }

    const { text, pageCount } = await extractTextFromBuffer(req.file);
    if (!text || text.length < 20) {
      return res.status(400).json({
        error: "Could not extract readable text from this file. Try a text-based PDF or TXT/MD notes.",
      });
    }

    const title = (req.body.title || req.file.originalname.replace(/\.[^.]+$/, "")).trim();
    const doc = await StudyDocument.create({
      user: req.user._id,
      title,
      originalName: req.file.originalname,
      mimeType: req.file.mimetype || "application/octet-stream",
      sizeBytes: req.file.size,
      pageCount,
      charCount: text.length,
      extractedText: text,
    });

    const reward = await awardActivity(req.user, { xp: 15, statKey: "notesUploaded" });
    return res.status(201).json({
      document: {
        _id: doc._id,
        title: doc.title,
        originalName: doc.originalName,
        mimeType: doc.mimeType,
        sizeBytes: doc.sizeBytes,
        pageCount: doc.pageCount,
        charCount: doc.charCount,
        summary: doc.summary,
        createdAt: doc.createdAt,
      },
      reward,
    });
  } catch (err) {
    return next(err);
  }
}

async function summarizeDocument(req, res, next) {
  try {
    const language = req.body.language || req.user.preferredLanguage || "English";
    const doc = await StudyDocument.findOne({ _id: req.params.id, user: req.user._id });
    if (!doc) return res.status(404).json({ error: "Document not found." });

    const excerpt = selectRelevantChunks(doc.extractedText, "", 12000);
    const summary = await chatCompletion({
      messages: [
        {
          role: "system",
          content: `You are Saarthi. Summarize study notes into concise exam-ready bullet points, key definitions, formulas, and takeaways using Markdown. ${languageInstruction(language)}`,
        },
        {
          role: "user",
          content: `Summarize "${doc.title}":\n\n"""\n${excerpt}\n"""`,
        },
      ],
    });

    doc.summary = summary;
    await doc.save();

    await SavedItem.create({
      user: req.user._id,
      type: "note-summary",
      title: `Summary: ${doc.title}`,
      content: summary,
      metadata: { documentId: doc._id, language },
    });

    const reward = await awardActivity(req.user, { xp: 10 });
    return res.json({ summary, reward });
  } catch (err) {
    return next(err);
  }
}

async function deleteDocument(req, res, next) {
  try {
    const deleted = await StudyDocument.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });
    if (!deleted) return res.status(404).json({ error: "Document not found." });
    return res.json({ success: true });
  } catch (err) {
    return next(err);
  }
}

module.exports = { listDocuments, uploadDocument, summarizeDocument, deleteDocument };
