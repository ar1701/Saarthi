const SavedItem = require("../models/SavedItem");
const {
  chatCompletion,
  visionCompletion,
  languageInstruction,
} = require("../services/openrouter");
const { awardActivity } = require("../services/gamification");

async function saveIfRequested(userId, saveToLibrary, payload) {
  if (!saveToLibrary) return null;
  return SavedItem.create({ user: userId, ...payload });
}

async function askQuestion(req, res, next) {
  try {
    const { question, language = req.user.preferredLanguage || "English", save = true } = req.body;
    if (!question || !question.trim()) {
      return res.status(400).json({ error: "Please enter a question." });
    }

    const result = await chatCompletion({
      messages: [
        {
          role: "system",
          content: `You are Saarthi, an encouraging AI tutor. Provide clear, structured educational answers using Markdown, bullet points, bold key terms, code blocks where relevant, and LaTeX math ($...$ / $$...$$). ${languageInstruction(language)}`,
        },
        { role: "user", content: question.trim() },
      ],
    });

    const saved = await saveIfRequested(req.user._id, save, {
      type: "ask",
      title: question.trim().slice(0, 70),
      content: result,
      metadata: { language, question: question.trim() },
    });

    const reward = await awardActivity(req.user, { xp: 10, statKey: "chatsSent" });
    return res.json({ result, savedItem: saved, reward });
  } catch (err) {
    return next(err);
  }
}

async function solveDoubt(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "Please upload an image of your problem." });
    }

    const note = (req.body.prompt || "").trim();
    const language = req.body.language || req.user.preferredLanguage || "English";
    const save = req.body.save !== "false";

    const prompt = note
      ? `Analyze this image and answer the student's question: "${note}". Show clear step-by-step reasoning and final answer.`
      : "Analyze the problem or question in this image. Give a clear overview, step-by-step breakdown, calculations (if math/physics), key concepts, and final answer.";

    const result = await visionCompletion({
      prompt,
      buffer: req.file.buffer,
      mimeType: req.file.mimetype,
      language,
    });

    const saved = await saveIfRequested(req.user._id, save, {
      type: "doubt",
      title: note ? `Doubt: ${note.slice(0, 60)}` : `Visual Doubt: ${req.file.originalname}`,
      content: result,
      metadata: { language, fileName: req.file.originalname, note },
    });

    const reward = await awardActivity(req.user, { xp: 20, statKey: "doubtsSolved" });
    return res.json({ result, savedItem: saved, reward });
  } catch (err) {
    return next(err);
  }
}

async function generateSyllabus(req, res, next) {
  try {
    const { std, subject, language = req.user.preferredLanguage || "English", save = true } = req.body;
    if (!std || !subject) {
      return res.status(400).json({ error: "Grade/class and subject are required." });
    }

    const result = await chatCompletion({
      messages: [
        {
          role: "system",
          content: `You are Saarthi, an expert NEP 2020 curriculum designer. Produce structured syllabi in Markdown with units, topics, learning objectives, suggested activities/assessments, duration, and key skills. ${languageInstruction(language)}`,
        },
        {
          role: "user",
          content: `Create a comprehensive syllabus for Grade/Class "${std}" — Subject: "${subject}" aligned with NEP 2020.`,
        },
      ],
      maxTokens: 2500,
    });

    const saved = await saveIfRequested(req.user._id, save, {
      type: "syllabus",
      title: `${std} — ${subject} Syllabus`,
      content: result,
      metadata: { std, subject, language },
    });

    const reward = await awardActivity(req.user, { xp: 15 });
    return res.json({ result, savedItem: saved, reward });
  } catch (err) {
    return next(err);
  }
}

async function writeEssay(req, res, next) {
  try {
    const {
      topic,
      type = "argumentative",
      length = "500",
      language = req.user.preferredLanguage || "English",
      save = true,
    } = req.body;
    if (!topic) {
      return res.status(400).json({ error: "Essay topic is required." });
    }

    const result = await chatCompletion({
      messages: [
        {
          role: "system",
          content: `You are Saarthi, an academic writing mentor. Write well-structured, original essays with clear headings, strong introduction, evidence-backed body paragraphs, and a thoughtful conclusion in Markdown. ${languageInstruction(language)}`,
        },
        {
          role: "user",
          content: `Write a ${type} essay on "${topic}" of approximately ${length} words.`,
        },
      ],
      maxTokens: 2500,
    });

    const saved = await saveIfRequested(req.user._id, save, {
      type: "essay",
      title: `Essay: ${topic.slice(0, 60)}`,
      content: result,
      metadata: { topic, essayType: type, length, language },
    });

    const reward = await awardActivity(req.user, { xp: 15 });
    return res.json({ result, savedItem: saved, reward });
  } catch (err) {
    return next(err);
  }
}

async function explainCode(req, res, next) {
  try {
    const {
      code,
      language: progLang = "javascript",
      responseLanguage = req.user.preferredLanguage || "English",
      save = true,
    } = req.body;
    if (!code || !code.trim()) {
      return res.status(400).json({ error: "Please paste some code to explain." });
    }

    const result = await chatCompletion({
      messages: [
        {
          role: "system",
          content: `You are Saarthi, a computer science tutor. Explain code clearly with: 1) Summary, 2) Step-by-step walkthrough, 3) Time & space complexity if applicable, 4) Improvements/edge cases, 5) Real-world use cases. Use Markdown and fenced code blocks. ${languageInstruction(responseLanguage)}`,
        },
        {
          role: "user",
          content: `Explain this ${progLang} code:\n\n\`\`\`${progLang}\n${code}\n\`\`\``,
        },
      ],
      maxTokens: 2400,
    });

    const saved = await saveIfRequested(req.user._id, save, {
      type: "code",
      title: `Code Explainer (${progLang})`,
      content: result,
      metadata: { progLang, language: responseLanguage },
    });

    const reward = await awardActivity(req.user, { xp: 15 });
    return res.json({ result, savedItem: saved, reward });
  } catch (err) {
    return next(err);
  }
}

async function createStudyPlan(req, res, next) {
  try {
    const {
      subjects,
      hours = "3",
      days = "6",
      goals = "",
      language = req.user.preferredLanguage || "English",
      save = true,
    } = req.body;
    if (!subjects || !subjects.trim()) {
      return res.status(400).json({ error: "Please list at least one subject." });
    }

    const result = await chatCompletion({
      messages: [
        {
          role: "system",
          content: `You are Saarthi, an academic coach. Build realistic, energizing weekly study schedules in Markdown using tables, Pomodoro break intervals, active recall strategies, and weekly milestones. ${languageInstruction(language)}`,
        },
        {
          role: "user",
          content: `Create a personalized study plan:\n- Subjects: ${subjects}\n- Hours/day: ${hours}\n- Days/week: ${days}\n- Goals: ${goals || "Master core concepts and improve exam performance"}`,
        },
      ],
      maxTokens: 2400,
    });

    const saved = await saveIfRequested(req.user._id, save, {
      type: "study-plan",
      title: `Study Plan: ${subjects.slice(0, 50)}`,
      content: result,
      metadata: { subjects, hours, days, goals, language },
    });

    const reward = await awardActivity(req.user, { xp: 15 });
    return res.json({ result, savedItem: saved, reward });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  askQuestion,
  solveDoubt,
  generateSyllabus,
  writeEssay,
  explainCode,
  createStudyPlan,
};
