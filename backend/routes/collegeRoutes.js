const express = require('express');
const router = express.Router();
const { getColleges, getCollegeById } = require('../controllers/collegeController');

// GET /api/colleges          — list with optional filters: q, exam, course, branch
router.get('/', getColleges);

// GET /api/colleges/:id      — single college by normalised college_code
router.get('/:id', getCollegeById);

module.exports = router;
