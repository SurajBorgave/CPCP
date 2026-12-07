const express = require('express');
const router = express.Router();
const {
  getCutoffs,
  getCutoffsByCollege,
  getCutoffsByYear,
  getCutoffsByRound,
  getCutoffsByCategory,
  getCutoffsByExam,
  getCutoffsByCourse,
  getCutoffsBySeatType,
} = require('../controllers/cutoffController');

// Primary unified endpoint (used by frontend)
// GET /api/cutoffs  — accepts query params: exam, year, capRound, category, seatType, branch, course, collegeId, q
router.get('/', getCutoffs);

// Legacy path-param routes (kept for backwards compatibility with the original backends)
router.get('/filters', getCutoffs);
router.get('/course/:course', getCutoffsByCourse);
router.get('/college/:college', getCutoffsByCollege);
router.get('/college/:college/filter', getCutoffsByCollege);
router.get('/year/:year', getCutoffsByYear);
router.get('/round/:round', getCutoffsByRound);
router.get('/category/:category', getCutoffsByCategory);
router.get('/exam/:exam', getCutoffsByExam);
router.get('/seat-type/:seatType', getCutoffsBySeatType);

module.exports = router;
