const express = require("express");
const authRoutes = require("./authRoutes");
const aiRoutes = require("./aiRoutes");
const chatRoutes = require("./chatRoutes");
const quizRoutes = require("./quizRoutes");
const flashcardRoutes = require("./flashcardRoutes");
const libraryRoutes = require("./libraryRoutes");
const documentRoutes = require("./documentRoutes");
const dashboardRoutes = require("./dashboardRoutes");
const contactRoutes = require("./contactRoutes");
const { getConfigWarnings } = require("../config/env");

const router = express.Router();

router.get("/health", (req, res) => {
  res.json({
    status: "ok",
    service: "saarthi-api",
    timestamp: new Date().toISOString(),
    configWarnings: getConfigWarnings(),
  });
});

router.use("/auth", authRoutes);
router.use("/ai", aiRoutes);
router.use("/chat", chatRoutes);
router.use("/quiz", quizRoutes);
router.use("/flashcards", flashcardRoutes);
router.use("/library", libraryRoutes);
router.use("/documents", documentRoutes);
router.use("/dashboard", dashboardRoutes);
router.use("/contact", contactRoutes);

module.exports = router;
