/**
 * cutoffController.js
 *
 * Unified controller that queries BOTH CET and JEE databases
 * and returns records shaped to match the frontend's CutoffRecord type:
 * {
 *   id, collegeId, collegeName, course, branch, category, seatType,
 *   exam, year, capRound, percentile, rank
 * }
 *
 * All parameter translation is handled via model/mapping.js.
 */

const CetCutoff = require('../model/cetSchema');
const { jeeCutoffSchema } = require('../model/jeeSchema');
const {
  yearToAcademic,
  academicToYear,
  roundToRoman,
  romanToRound,
  categoryToDbCodes,
  dbCodeToCategory,
  seatTypeToDbPattern,
  frontendExamToDb,
  dbExamToFrontend,
  normalizeCollegeCode,
  getCodeAliases,
} = require('../model/mapping');
const { resolveLocation } = require('../model/locations');
const { cleanBranchName, matchesCollegeQuery } = require('../model/branches');

// ── Serialisers ─────────────────────────────────────────────────────────────
function serializeCetRecord(r, docIndex, recIndex) {
  let seatType = r.seat_level || r.seat_type || '';
  const rawCat = (r.seat_category || '').toUpperCase();
  if (rawCat === 'MI' || rawCat.includes('MINORITY')) {
    if (r.college_status && r.college_status.includes('Minority - Jain')) {
      seatType = 'Jain Minority';
    } else if (r.college_status && r.college_status.includes('Minority - Muslim')) {
      seatType = 'Muslim Minority';
    } else if (r.college_status && r.college_status.includes('Minority - Christian')) {
      seatType = 'Christian Minority';
    } else if (r.college_status && r.college_status.includes('Minority - Hindi')) {
      seatType = 'Hindi Linguistic Minority';
    } else if (r.college_status && r.college_status.includes('Minority - Sindhi')) {
      seatType = 'Sindhi Linguistic Minority';
    } else if (r.college_status && r.college_status.includes('Minority - Gujarati')) {
      seatType = 'Gujarati Linguistic Minority';
    } else if (r.college_status && r.college_status.includes('Religious Minority')) {
      const match = r.college_status.match(/Religious Minority\s*-\s*([A-Za-z]+)/i);
      seatType = match ? `${match[1]} Minority` : 'Religious Minority';
    } else if (r.college_status && r.college_status.includes('Linguistic Minority')) {
      const match = r.college_status.match(/Linguistic Minority\s*-\s*([A-Za-z]+)/i);
      seatType = match ? `${match[1]} Linguistic Minority` : 'Linguistic Minority';
    } else {
      seatType = 'Minority Quota';
    }
  }

  const cleanedCourse = cleanBranchName(r.course_name);
  const normId = normalizeCollegeCode(r.college_code);
  const collegeId = (normId === '16006') ? '6006' : normId;

  return {
    id: `cet-${docIndex}-${recIndex}`,
    collegeId,
    collegeName: r.college_name || '',
    course: cleanedCourse,
    branch: cleanedCourse,
    category: dbCodeToCategory(r.seat_category),
    seatType: seatType,
    exam: 'MHT-CET',
    year: academicToYear(r.academic_year),
    capRound: romanToRound(r.round) || null,
    percentile: r.percentile || null,
    rank: r.merit_rank || null,
  };
}

function serializeJeeRecord(r, docIndex, recIndex) {
  const cleanedCourse = cleanBranchName(r.course_name);
  const normId = normalizeCollegeCode(r.college_code);
  const collegeId = (normId === '16006') ? '6006' : normId;

  return {
    id: `jee-${docIndex}-${recIndex}`,
    collegeId,
    collegeName: r.college_name || '',
    course: cleanedCourse,
    branch: cleanedCourse,
    category: 'AI',
    seatType: 'All India',
    exam: 'JEE Main',
    year: academicToYear(r.academic_year),
    capRound: romanToRound(r.round) || null,
    percentile: r.percentile || null,
    rank: r.all_india_merit || null,
  };
}

// ── Shared filter builder ────────────────────────────────────────────────────
// Returns a Mongoose query object for top-level document fields (year, round)
function buildDocQuery(q) {
  const query = {};
  const yearVal = q.year || q.academic_year;
  if (yearVal) {
    const academicYear = yearToAcademic(yearVal);
    if (academicYear) query.academic_year = academicYear;
    else query.academic_year = yearVal;
  }
  if (q.capRound) {
    const roman = roundToRoman(q.capRound);
    if (roman) query.round = roman;
  }
  return query;
}

// Returns a filter function for individual records (applied in JS after DB fetch)
function buildRecordFilter(q) {
  const categoryFilter = q.category ? q.category.trim() : null;
  const seatTypePattern = q.seatType ? seatTypeToDbPattern(q.seatType) : null;
  const districtFilter = q.district ? q.district.trim().toLowerCase() : null;
  const divisionFilter = q.division ? q.division.trim().toLowerCase() : null;

  // Normalise branch filter; ignore generic "b.e." / "b.tech" which would match nothing
  let rawBranch = (q.branch || '').trim();
  if (!rawBranch && q.course && !['b.e.', 'b.tech', 'be', 'btech'].includes(q.course.toLowerCase())) {
    rawBranch = q.course.trim();
  }
  const branchNorm = rawBranch ? cleanBranchName(rawBranch).toLowerCase() : '';

  const collegeIdNorm = q.collegeId ? normalizeCollegeCode(q.collegeId) : null;
  const collegeCodeNorm = q.college ? normalizeCollegeCode(q.college) : null;
  const searchId = collegeIdNorm || collegeCodeNorm;
  const targetCodes = searchId ? getCodeAliases(searchId) : null;
  const collegeIdsNorm = q.collegeIds
    ? Array.from(new Set(q.collegeIds.split(',').map(normalizeCollegeCode).flatMap(getCodeAliases).filter(Boolean)))
    : null;
  const qText = (q.q || '').trim();

  // Location cache for speed
  const locMap = {};

  return (r) => {
    const codeNorm = normalizeCollegeCode(r.college_code);
    if (targetCodes && !targetCodes.includes(codeNorm)) return false;
    if (collegeIdsNorm && !collegeIdsNorm.includes(codeNorm)) return false;

    // Resolve location for district, division, and smart query matching
    let loc = locMap[codeNorm];
    if (!loc) {
      loc = resolveLocation(r.college_name, codeNorm);
      locMap[codeNorm] = loc;
    }

    // District filter
    if (districtFilter && (loc.district || '').toLowerCase() !== districtFilter) {
      return false;
    }

    // Division filter
    if (divisionFilter && (loc.division || '').toLowerCase() !== divisionFilter) {
      return false;
    }

    // Query filter (name, city, district, code, and aliases like wit, pict, coep, etc.)
    if (qText && !matchesCollegeQuery(qText, codeNorm, r.college_name, loc)) {
      return false;
    }

    // Check category against canonical frontend category
    const isJeeRec = (r.exam && String(r.exam).toLowerCase().includes('jee')) || r.seat_category === 'AI' || r.all_india_merit != null;
    if (categoryFilter) {
      const canon = dbCodeToCategory(r.seat_category);
      if (categoryFilter === 'MI' || categoryFilter.toLowerCase().includes('minority')) {
        if (canon !== 'MI' && r.seat_category !== 'MI') return false;
      } else if (categoryFilter === 'AI' || categoryFilter.toLowerCase().includes('all india')) {
        if (canon !== 'AI' && r.seat_category !== 'AI') return false;
      } else if (isJeeRec) {
        // In Maharashtra DTE CAP rounds, JEE Main admissions are All India (AI) merit seats (no state caste quotas).
        // If candidate filters by OPEN (General) or AI, include JEE cutoffs.
        if (categoryFilter !== 'OPEN' && categoryFilter !== 'AI') return false;
      } else if (canon !== categoryFilter) {
        return false;
      }
    }

    // Seat type
    if (seatTypePattern) {
      if (isJeeRec) {
        const st = (r.seat_level || r.seat_type || 'All India').toLowerCase();
        if (seatTypePattern.toLowerCase().includes('all india') || seatTypePattern.toLowerCase() === 'ai') {
          // matches
        } else if (seatTypePattern.toLowerCase().includes('state level')) {
          // State level filter: exclude JEE All India
          return false;
        } else if (!st.includes(seatTypePattern.toLowerCase())) {
          return false;
        }
      } else {
        if (!(r.seat_level || r.seat_type || '').toLowerCase().includes(seatTypePattern.toLowerCase())) return false;
      }
    }

    // Branch match
    if (branchNorm) {
      const cClean = cleanBranchName(r.course_name).toLowerCase();
      if (!cClean.includes(branchNorm)) return false;
    }

    return true;
  };
}

// ── Main unified query ───────────────────────────────────────────────────────
async function queryBothDBs(req) {
  const jeeConn = req.app.locals.jeeConn;
  const q = req.query;
  const examFilter = q.exam ? frontendExamToDb(q.exam) : null;

  const docQuery = buildDocQuery(q);
  const recordFilter = buildRecordFilter(q);

  const collegeIdNorm = q.collegeId ? normalizeCollegeCode(q.collegeId) : null;
  const collegeCodeNorm = q.college ? normalizeCollegeCode(q.college) : null;
  const searchId = collegeIdNorm || collegeCodeNorm;
  const collegeIdsNorm = q.collegeIds
    ? q.collegeIds.split(',').map(normalizeCollegeCode).filter(Boolean)
    : null;

  const isCollegeSpecific = !!(searchId || collegeIdsNorm);
  const hasFilter = !!(q.year || q.academic_year || q.capRound || q.category || q.branch || q.course || q.district || q.division || q.q || q.seatType || examFilter);

  const maxPerCollege = (isCollegeSpecific || hasFilter) ? Infinity : 30;
  const defaultLimit = isCollegeSpecific ? 6000 : (hasFilter ? 15000 : 8000);
  const limit = q.limit ? parseInt(q.limit, 10) : defaultLimit;

  // Fetch candidate documents from both databases
  let cetDocs = [];
  if (!examFilter || examFilter === 'MHT-CET') {
    cetDocs = await CetCutoff.find(docQuery).lean();
  }

  let jeeDocs = [];
  if (!examFilter || examFilter === 'JEE(Main)') {
    const JeeCutoff = jeeConn.model('JeeCutoff', jeeCutoffSchema, 'JEE_cutoffs');
    jeeDocs = await JeeCutoff.find(docQuery).lean();
  }

  const results = [];
  const collegeCountMap = {};

  // Case 1: College-specific queries (college details page, compare page)
  // Deliver 100% of all departments, years, and rounds without batch limiting
  if (isCollegeSpecific) {
    for (let di = 0; di < cetDocs.length; di++) {
      const doc = cetDocs[di];
      for (let ri = 0; ri < (doc.records || []).length; ri++) {
        const r = doc.records[ri];
        if (recordFilter(r)) {
          results.push(serializeCetRecord(r, di, ri));
        }
      }
    }
    for (let di = 0; di < jeeDocs.length; di++) {
      const doc = jeeDocs[di];
      for (let ri = 0; ri < (doc.records || []).length; ri++) {
        const r = doc.records[ri];
        if (recordFilter(r)) {
          results.push(serializeJeeRecord(r, di, ri));
        }
      }
    }
    return results;
  }

  // Case 2: General / Filtered exploratory queries across the system
  // Group documents into (year, round) logical batches so every academic year (2026, 2025, 2024, 2023)
  // and every CAP round (1, 2, 3, 4) is guaranteed proportional representation without starvation.

  // 1. Group CET chunk documents into logical (academic_year, round) batches
  const cetBatches = new Map();
  for (let di = 0; di < cetDocs.length; di++) {
    const doc = cetDocs[di];
    const key = `${doc.academic_year}_${doc.round}`;
    if (!cetBatches.has(key)) cetBatches.set(key, []);
    cetBatches.get(key).push({ doc, di });
  }

  // 2. Prepare JEE batches
  const jeeBatches = jeeDocs.map((doc, di) => ({ key: `${doc.academic_year}_${doc.round}`, doc, di }));

  // Helper to sort batches: latest years first (2026-27 > 2025-26 > 2024-25 > 2023-24), then round ascending
  const roundOrder = { 'I': 1, 'II': 2, 'III': 3, 'IV': 4 };
  const batchComparator = (aKey, bKey) => {
    const [aYr, aRnd] = aKey.split('_');
    const [bYr, bRnd] = bKey.split('_');
    if (aYr !== bYr) return bYr.localeCompare(aYr); // latest year first
    return (roundOrder[aRnd] || 1) - (roundOrder[bRnd] || 1);
  };

  const sortedCetKeys = Array.from(cetBatches.keys()).sort(batchComparator);
  jeeBatches.sort((a, b) => batchComparator(a.key, b.key));

  const totalBatches = sortedCetKeys.length + jeeBatches.length;
  const perBatchTarget = totalBatches > 0 ? Math.ceil(limit / totalBatches) : limit;

  // Interleaved / fair sampling across all matching batches
  const batchRecords = [];

  for (const key of sortedCetKeys) {
    const chunks = cetBatches.get(key);
    let count = 0;
    for (const { doc, di } of chunks) {
      for (let ri = 0; ri < (doc.records || []).length; ri++) {
        const r = doc.records[ri];
        if (recordFilter(r)) {
          const codeNorm = normalizeCollegeCode(r.college_code);
          if (maxPerCollege !== Infinity && (collegeCountMap[codeNorm] || 0) >= maxPerCollege) {
            continue;
          }
          collegeCountMap[codeNorm] = (collegeCountMap[codeNorm] || 0) + 1;
          batchRecords.push(serializeCetRecord(r, di, ri));
          count++;
          if (count >= perBatchTarget) break;
        }
      }
      if (count >= perBatchTarget) break;
    }
  }

  for (const { doc, di } of jeeBatches) {
    let count = 0;
    for (let ri = 0; ri < (doc.records || []).length; ri++) {
      const r = doc.records[ri];
      if (recordFilter(r)) {
        const codeNorm = normalizeCollegeCode(r.college_code);
        if (maxPerCollege !== Infinity && (collegeCountMap[codeNorm] || 0) >= maxPerCollege) {
          continue;
        }
        collegeCountMap[codeNorm] = (collegeCountMap[codeNorm] || 0) + 1;
        batchRecords.push(serializeJeeRecord(r, di, ri));
        count++;
        if (count >= perBatchTarget) break;
      }
    }
  }

  return batchRecords.slice(0, limit);
}

// ── Route handlers ───────────────────────────────────────────────────────────

// GET /api/cutoffs  (and legacy GET /cutoffs/filters)
const getCutoffs = async (req, res) => {
  try {
    const results = await queryBothDBs(req);
    res.json(results);
  } catch (err) {
    console.error('[getCutoffs]', err);
    res.status(500).json({ message: err.message });
  }
};

// GET /api/cutoffs/college/:code   (legacy route kept for compat)
const getCutoffsByCollege = async (req, res) => {
  try {
    req.query.collegeId = req.params.code || req.params.college;
    const results = await queryBothDBs(req);
    if (!results.length) return res.status(404).json({ message: 'College not found' });
    res.json(results);
  } catch (err) {
    console.error('[getCutoffsByCollege]', err);
    res.status(500).json({ message: err.message });
  }
};

// GET /api/cutoffs/year/:year   (legacy)
const getCutoffsByYear = async (req, res) => {
  try {
    req.query.year = req.params.year;
    const results = await queryBothDBs(req);
    res.json(results);
  } catch (err) {
    console.error('[getCutoffsByYear]', err);
    res.status(500).json({ message: err.message });
  }
};

// GET /api/cutoffs/round/:round   (legacy — accepts "I"/"1")
const getCutoffsByRound = async (req, res) => {
  try {
    const r = req.params.round;
    // Accept both "I" and "1"
    req.query.capRound = isNaN(r) ? String({ I: 1, II: 2, III: 3, IV: 4 }[r.toUpperCase()] || 1) : r;
    const results = await queryBothDBs(req);
    res.json(results);
  } catch (err) {
    console.error('[getCutoffsByRound]', err);
    res.status(500).json({ message: err.message });
  }
};

// GET /api/cutoffs/category/:category   (legacy — accepts "GOPENS" or "OPEN")
const getCutoffsByCategory = async (req, res) => {
  try {
    req.query.category = req.params.category;
    const results = await queryBothDBs(req);
    res.json(results);
  } catch (err) {
    console.error('[getCutoffsByCategory]', err);
    res.status(500).json({ message: err.message });
  }
};

// GET /api/cutoffs/exam/:exam
const getCutoffsByExam = async (req, res) => {
  try {
    req.query.exam = req.params.exam;
    const results = await queryBothDBs(req);
    if (!results.length) return res.status(404).json({ message: 'No cutoffs found for this exam' });
    res.json(results);
  } catch (err) {
    console.error('[getCutoffsByExam]', err);
    res.status(500).json({ message: err.message });
  }
};

// GET /api/cutoffs/course/:course
const getCutoffsByCourse = async (req, res) => {
  try {
    req.query.branch = req.params.course;
    const results = await queryBothDBs(req);
    res.json(results);
  } catch (err) {
    console.error('[getCutoffsByCourse]', err);
    res.status(500).json({ message: err.message });
  }
};

// GET /api/cutoffs/seat-type/:seatType
const getCutoffsBySeatType = async (req, res) => {
  try {
    req.query.seatType = req.params.seatType;
    const results = await queryBothDBs(req);
    if (!results.length) return res.status(404).json({ message: 'No cutoffs found for this seat type' });
    res.json(results);
  } catch (err) {
    console.error('[getCutoffsBySeatType]', err);
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  getCutoffs,
  getCutoffsByCollege,
  getCutoffsByYear,
  getCutoffsByRound,
  getCutoffsByCategory,
  getCutoffsByExam,
  getCutoffsByCourse,
  getCutoffsBySeatType,
};
