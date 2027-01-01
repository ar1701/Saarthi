const ChatThread = require("../models/ChatThread");
const StudyDocument = require("../models/StudyDocument");
const { streamChatCompletion, languageInstruction } = require("../services/openrouter");
const { selectRelevantChunks } = require("../services/documentParser");
const { awardActivity } = require("../services/gamification");

async function listThreads(req, res, next) {
  try {
    const threads = await ChatThread.find({ user: req.user._id })
      .select("title language documentId updatedAt createdAt messages")
      .sort({ updatedAt: -1 })
      .limit(30)
      .lean();

    const formatted = threads.map((t) => ({
      _id: t._id,
      title: t.title,
      language: t.language,
      documentId: t.documentId,
      messageCount: t.messages?.length || 0,
      lastMessage: t.messages?.length ? t.messages[t.messages.length - 1].content.slice(0, 80) : "",
      updatedAt: t.updatedAt,
    }));

    return res.json({ threads: formatted });
  } catch (err) {
    return next(err);
  }
}

async function getThread(req, res, next) {
  try {
    const thread = await ChatThread.findOne({ _id: req.params.id, user: req.user._id });
    if (!thread) {
      return res.status(404).json({ error: "Conversation not found." });
    }
    return res.json({ thread });
  } catch (err) {
    return next(err);
  }
}

async function deleteThread(req, res, next) {
  try {
    const deleted = await ChatThread.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });
    if (!deleted) {
      return res.status(404).json({ error: "Conversation not found." });
    }
    return res.json({ success: true });
  } catch (err) {
    return next(err);
  }
}

async function streamMessage(req, res) {
  const { message, threadId, language = req.user.preferredLanguage || "English", documentId } = req.body;

  if (!message || !message.trim()) {
    return res.status(400).json({ error: "Message cannot be empty." });
  }

  // Configure Server-Sent Events (SSE)
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");
  if (res.flushHeaders) res.flushHeaders();

  const sendEvent = (event, data) => {
    res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
  };

  try {
    let thread = null;
    if (threadId) {
      thread = await ChatThread.findOne({ _id: threadId, user: req.user._id });
    }
    if (!thread) {
      thread = await ChatThread.create({
        user: req.user._id,
        title: message.trim().slice(0, 52),
        language,
        documentId: documentId || null,
        messages: [],
      });
    }

    const activeDocId = documentId || thread.documentId;
    let docContext = "";
    if (activeDocId) {
      const doc = await StudyDocument.findOne({ _id: activeDocId, user: req.user._id });
      if (doc) {
        const excerpt = selectRelevantChunks(doc.extractedText, message, 10000);
        docContext = `\n\nThe student attached study notes titled "${doc.title}". Ground your answer in these excerpts when relevant:\n"""\n${excerpt}\n"""`;
      }
    }

    thread.language = language;
    thread.messages.push({ role: "user", content: message.trim() });
    await thread.save();

    sendEvent("meta", { threadId: thread._id, title: thread.title });

    const historyMessages = thread.messages.slice(-12).map((m, idx, arr) => {
      if (idx === arr.length - 1 && m.role === "user" && language && language !== "English") {
        return {
          role: m.role,
          content: `${m.content}\n\n(Please respond entirely in ${language}.)`,
        };
      }
      return {
        role: m.role,
        content: m.content,
      };
    });

    const fullAssistantText = await streamChatCompletion({
      messages: [
        {
          role: "system",
          content: `You are Saarthi, a friendly, brilliant AI tutor. Explain concepts clearly with Markdown headings, bullet points, bold terms, code blocks, and LaTeX math ($...$ / $$...$$). Be concise, encouraging, and accurate. ${languageInstruction(language)}${docContext}`,
        },
        ...historyMessages,
      ],
      onChunk: (delta) => sendEvent("chunk", { delta }),
    });

    thread.messages.push({ role: "assistant", content: fullAssistantText });
    await thread.save();

    const reward = await awardActivity(req.user, { xp: 8, statKey: "chatsSent" });
    sendEvent("done", { threadId: thread._id, title: thread.title, reward });
    res.end();
  } catch (err) {
    console.error("[Stream Error]", err.message);
    sendEvent("error", { error: err.message || "Streaming failed. Please try again." });
    res.end();
  }
}

module.exports = { listThreads, getThread, deleteThread, streamMessage };
