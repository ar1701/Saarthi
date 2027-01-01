const express = require("express");
const aiController = require("../controllers/aiController");
const { requireAuth } = require("../middleware/auth");
const { uploadImage } = require("../middleware/upload");

const router = express.Router();

router.use(requireAuth);

router.post("/ask", aiController.askQuestion);
router.post("/doubt", uploadImage.single("image"), aiController.solveDoubt);
router.post("/syllabus", aiController.generateSyllabus);
router.post("/essay", aiController.writeEssay);
router.post("/code-explain", aiController.explainCode);
router.post("/study-plan", aiController.createStudyPlan);

module.exports = router;
