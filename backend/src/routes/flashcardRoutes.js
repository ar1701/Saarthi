const express = require("express");
const flashcardController = require("../controllers/flashcardController");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

router.use(requireAuth);

router.get("/", flashcardController.listDecks);
router.get("/:id", flashcardController.getDeck);
router.post("/generate", flashcardController.generateDeck);
router.post("/:deckId/cards/:cardId/review", flashcardController.reviewCard);
router.delete("/:id", flashcardController.deleteDeck);

module.exports = router;
