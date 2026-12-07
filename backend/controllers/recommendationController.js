/**
 * recommendationController.js
 *
 * Server-side implementation of the "Dream / Moderate / Safe" recommender.
 * Mirrors the classify() logic from src/lib/api.ts so both sides are consistent.
 *
 * Frontend sends:
 *   GET /api/recommendations?exam=MHT-CET&percentile=95.5&category=OPEN
 *                            &branches=Computer%20Engineering,IT&seatType=State%20Level
 *
 * Response: Array of { tier: "Dream"|"Moderate"|"Safe", record: CutoffRecord }
 */

const CetCutoff = require('../model/cetSchema');
const { jeeCutoffSchema } = require('../model/jeeSchema');
const {
  academicToYear,
  romanToRound,
  categoryToDbCodes,
  dbCodeToCategory,
  normalizeCollegeCode,
  frontendExamToDb,
} = require('../model/mapping');
const { cleanBranchName } = require('../model/branches');

// Same thresholds as frontend classify()
function classify(percentile, cutoff) {
  const diff = cutoff - percentile;
  if (diff > 0 && diff <= 3)     return 'Dream';
  if (diff <= 0 && diff > -2.5)  return 'Moderate';
  if (diff <= -2.5 && diff > -8) return 'Safe';
  return null;
}

const getRecommendations = async (req, res) => {
  try {
    const input = { ...req.query, ...req.body };
    const { exam, percentile, category, branches, seatType } = input;

    if (!percentile || isNaN(Number(percentile))) {
      return res.status(400).json({ message: 'percentile is required and must be a number' });
    }
    if (!exam) return res.status(400).json({ message: 'exam is required' });
    if (!category) return res.status(400).json({ message: 'category is required' });

    const p = Number(percentile);
    const branchList = Array.isArray(branches)
      ? branches.map(b => String(b).trim()).filter(Boolean)
      : (branches ? String(branches).split(',').map(b => b.trim()).filter(Boolean) : []);
    const dbExam = frontendExamToDb(exam);
    const categoryDbCodes = categoryToDbCodes(category);

    // ── Find the latest academic year in the DB ──────────────────────────────
    let latestYear = 0;

    const isJee = dbExam === 'JEE(Main)';
    const jeeConn = req.app.locals.jeeConn;

    let docs;
    if (isJee) {
      const JeeCutoff = jeeConn.model('JeeCutoff', jeeCutoffSchema, 'JEE_cutoffs');
      // Get only round I docs for recommendations
      docs = await JeeCutoff.find({ round: 'I' });
    } else {
      docs = await CetCutoff.find({ round: 'I' });
    }

    // Find the latest year across all docs
    for (const doc of docs) {
      const y = academicToYear(doc.academic_year) || 0;
      if (y > latestYear) latestYear = y;
    }

    const recs = [];

    for (const doc of docs) {
      const docYear = academicToYear(doc.academic_year);
      if (docYear !== latestYear) continue; // Only latest year

      doc.records.forEach((r, ri) => {
        // Category filter using canonical frontend category
        if (isJee) {
          if (category && category !== 'AI' && category !== 'OPEN' && category !== 'All') return;
        } else {
          const canonCat = dbCodeToCategory(r.seat_category);
          if (category && category !== 'All') {
            if (category === 'MI' || category.toLowerCase().includes('minority')) {
              if (canonCat !== 'MI' && r.seat_category !== 'MI') return;
            } else if (category === 'AI' || category.toLowerCase().includes('all india')) {
              if (canonCat !== 'AI' && r.seat_category !== 'AI') return;
            } else if (canonCat !== category) {
              return;
            }
          }
        }

        // Branch filter with normalisation (& -> and, engg -> engineering)
        if (branchList.length > 0) {
          const courseNorm = (r.course_name || '')
            .toLowerCase()
            .replace(/&/g, 'and')
            .replace(/engg\.?/g, 'engineering')
            .replace(/[^a-z0-9]/g, ' ')
            .replace(/\s+/g, ' ')
            .trim();
          const match = branchList.some(b => {
            const bNorm = b.toLowerCase()
              .replace(/&/g, 'and')
              .replace(/engg\.?/g, 'engineering')
              .replace(/[^a-z0-9]/g, ' ')
              .replace(/\s+/g, ' ')
              .trim();
            return courseNorm.includes(bNorm);
          });
          if (!match) return;
        }

        // Seat type filter (if specified and not "All")
        if (!isJee && seatType && seatType !== '' && seatType !== 'All' && seatType !== 'All India') {
          if (!(r.seat_level || r.seat_type || '').toLowerCase().includes(seatType.toLowerCase())) return;
        }

        if (!r.percentile) return;

        // Filter out extreme single-candidate outliers (e.g. 100% on niche branches in private colleges)
        const codeNorm = normalizeCollegeCode(r.college_code);
        const isTopInstitute = ['16006', '6006', '3012', '3014', '6271', '6273', '6007'].includes(codeNorm);
        if (r.percentile >= 99.9 && !isTopInstitute && p < 99.0) return;

        const tier = classify(p, r.percentile);
        if (!tier) return;

        const cleanedCourse = cleanBranchName(r.course_name);

        const displayCollegeId = (codeNorm === '16006') ? '6006' : codeNorm;

        const record = isJee
          ? {
              id: `jee-rec-${ri}`,
              collegeId: displayCollegeId,
              collegeName: r.college_name || '',
              course: cleanedCourse,
              branch: cleanedCourse,
              category: 'AI',
              seatType: r.seat_type || 'All India',
              exam: 'JEE Main',
              year: docYear,
              capRound: 1,
              percentile: r.percentile,
              rank: r.all_india_merit || null,
            }
          : {
              id: `cet-rec-${ri}`,
              collegeId: displayCollegeId,
              collegeName: r.college_name || '',
              course: cleanedCourse,
              branch: cleanedCourse,
              category: dbCodeToCategory(r.seat_category),
              seatType: r.seat_level || r.seat_type || '',
              exam: 'MHT-CET',
              year: docYear,
              capRound: 1,
              percentile: r.percentile,
              rank: r.merit_rank || null,
            };

        recs.push({ tier, record });
      });
    }

    // Sort by percentile descending (highest cutoff first within each tier)
    recs.sort((a, b) => (b.record.percentile ?? 0) - (a.record.percentile ?? 0));

    res.json(recs);
  } catch (err) {
    console.error('[getRecommendations]', err);
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getRecommendations };
