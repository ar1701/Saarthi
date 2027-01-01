const express = require("express");
const dashboardController = require("../controllers/dashboardController");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

router.get("/", requireAuth, dashboardController.getDashboard);
router.post("/mission/accept", requireAuth, dashboardController.acceptDailyMission);

module.exports = router;
