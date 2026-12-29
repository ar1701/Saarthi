const express = require("express");
const documentController = require("../controllers/documentController");
const { requireAuth } = require("../middleware/auth");
const { uploadDocument } = require("../middleware/upload");

const router = express.Router();

router.use(requireAuth);

router.get("/", documentController.listDocuments);
router.post("/upload", uploadDocument.single("file"), documentController.uploadDocument);
router.post("/:id/summarize", documentController.summarizeDocument);
router.delete("/:id", documentController.deleteDocument);

module.exports = router;
