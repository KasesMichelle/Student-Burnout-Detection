const express = require("express");
const router = express.Router();
const Assessment = require("../controllers/AssessmentController");

router.get("/questions", Assessment.getQuestions);
router.post("/submit", Assessment.submitAssessment);
router.get("/history/:user_id", Assessment.getHistory); // NEW

module.exports = router;