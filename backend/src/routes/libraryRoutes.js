const express = require("express");
const libraryController = require("../controllers/libraryController");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

router.use(requireAuth);

router.get("/", libraryController.listItems);
router.get("/:id", libraryController.getItem);
router.delete("/:id", libraryController.deleteItem);

module.exports = router;
