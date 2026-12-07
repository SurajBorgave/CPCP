const express = require('express');
const router = express.Router();
const { getRecommendations } = require('../controllers/recommendationController');

// GET & POST /api/recommendations
// Supports query params or JSON body: exam, percentile, category, branches (comma-separated or array), seatType
router.get('/', getRecommendations);
router.post('/', getRecommendations);

module.exports = router;
