/**
 * collegeController.js
 *
 * Derives a College directory from the CET + JEE cutoff collections.
 * Uses MongoDB aggregation to extract distinct colleges efficiently
 * instead of loading all 280K+ records into Node.js memory.
 */

const CetCutoff = require('../model/cetSchema');
const { jeeCutoffSchema } = require('../model/jeeSchema');
const {
  normalizeCollegeCode,
  getCodeAliases,
  inferCollegeType,
} = require('../model/mapping');
const {
  resolveLocation,
  formatLocationDisplay,
} = require('../model/locations');
const {
  cleanBranchName,
  matchesCollegeQuery,
} = require('../model/branches');

// In-memory cache for fast college directory serving
let cachedColleges = null;
let lastCacheTime = 0;
const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes

function extractMinorityDetails(status) {
  if (!status) return { isMinority: false, minority: '', statusText: '' };
  const s = String(status);
  if (!s.toLowerCase().includes('minority')) {
    return { isMinority: false, minority: '', statusText: s };
  }
  let minority = 'Minority Quota';
  if (s.includes('Minority - Jain')) minority = 'Jain Religious Minority';
  else if (s.includes('Minority - Muslim')) minority = 'Muslim Religious Minority';
  else if (s.includes('Minority - Christian')) minority = 'Christian Religious Minority';
  else if (s.includes('Minority - Roman Catholics')) minority = 'Christian (Roman Catholic) Minority';
  else if (s.includes('Minority - Hindi')) minority = 'Hindi Linguistic Minority';
  else if (s.includes('Minority - Sindhi')) minority = 'Sindhi Linguistic Minority';
  else if (s.includes('Minority - Gujarathi(Jain)')) minority = 'Gujarathi (Jain) Minority';
  else if (s.includes('Minority - Gujarathi')) minority = 'Gujarathi Linguistic Minority';
  else if (s.includes('Minority - Punjabi')) minority = 'Punjabi Linguistic Minority';
  else if (s.includes('Minority - Tamil')) minority = 'Tamil Linguistic Minority';
  else if (s.includes('Minority - Malyalam')) minority = 'Malayalam Linguistic Minority';
  else if (s.includes('Religious Minority')) minority = 'Religious Minority';
  else if (s.includes('Linguistic Minority')) minority = 'Linguistic Minority';

  return { isMinority: true, minority, statusText: s };
}

// ── Efficient aggregation-based college extraction ──────────────────────────
async function getDistinctCollegesFromCet() {
  const results = await CetCutoff.aggregate([
    { $unwind: '$records' },
    {
      $group: {
        _id: '$records.college_code',
        name: { $first: '$records.college_name' },
        status: { $first: '$records.college_status' },
        university: { $first: '$records.home_university' },
        courses: { $addToSet: '$records.course_name' },
      }
    },
    { $sort: { _id: 1 } }
  ]).allowDiskUse(true);

  return results.map(r => {
    const id = normalizeCollegeCode(r._id);
    const loc = resolveLocation(r.name, id);
    const min = extractMinorityDetails(r.status);
    const cleanedCourses = Array.from(new Set((r.courses || []).map(cleanBranchName).filter(Boolean))).sort();

    return {
      id,
      name: r.name || '',
      city: loc.city || '',
      district: loc.district || '',
      division: loc.division || '',
      location: formatLocationDisplay(loc.city, loc.district),
      type: inferCollegeType(r.status),
      university: loc.university || r.university || '',
      established: loc.established || 0,
      courses: cleanedCourses,
      isMinority: min.isMinority,
      minority: min.minority,
      status: min.statusText,
      _source: 'CET',
    };
  });
}

async function getDistinctCollegesFromJee(jeeConn) {
  const JeeCutoff = jeeConn.model('JeeCutoff', jeeCutoffSchema, 'JEE_cutoffs');
  const results = await JeeCutoff.aggregate([
    { $unwind: '$records' },
    {
      $group: {
        _id: '$records.college_code',
        name: { $first: '$records.college_name' },
        courses: { $addToSet: '$records.course_name' },
      }
    },
    { $sort: { _id: 1 } }
  ]).allowDiskUse(true);

  return results.map(r => {
    const id = normalizeCollegeCode(r._id);
    const loc = resolveLocation(r.name, id);
    const cleanedCourses = Array.from(new Set((r.courses || []).map(cleanBranchName).filter(Boolean))).sort();

    return {
      id,
      name: r.name || '',
      city: loc.city || '',
      district: loc.district || '',
      division: loc.division || '',
      location: formatLocationDisplay(loc.city, loc.district),
      type: 'Private',
      university: loc.university || '',
      established: loc.established || 0,
      courses: cleanedCourses,
      isMinority: false,
      minority: '',
      status: '',
      _source: 'JEE',
    };
  });
}

// ── Merge CET + JEE colleges ────────────────────────────────────────────────
function mergeColleges(cetList, jeeList) {
  const map = {};

  // CET colleges first (they have college_status → type info)
  for (const c of cetList) {
    map[c.id] = { ...c };
  }

  // Merge JEE colleges — add courses, don't overwrite CET info
  for (const j of jeeList) {
    if (map[j.id]) {
      const existingCourses = new Set(map[j.id].courses);
      for (const course of j.courses) existingCourses.add(course);
      map[j.id].courses = Array.from(existingCourses).sort();
      if (!map[j.id].city && j.city) map[j.id].city = j.city;
      if (!map[j.id].district && j.district) map[j.id].district = j.district;
      if (!map[j.id].division && j.division) map[j.id].division = j.division;
      if (!map[j.id].location && j.location) map[j.id].location = j.location;
      if (!map[j.id].university && j.university) map[j.id].university = j.university;
    } else {
      map[j.id] = { ...j };
    }
  }

  // Unify 16006 and 6006 (COEP Technological University Pune)
  if (map['16006'] && map['6006']) {
    const combinedCourses = new Set([...(map['6006'].courses || []), ...(map['16006'].courses || [])]);
    map['6006'].courses = Array.from(combinedCourses).sort();
    map['6006'].type = map['16006'].type || map['6006'].type;
    map['6006'].status = map['16006'].status || map['6006'].status;
    map['6006'].aliases = ['16006'];
    delete map['16006'];
  } else if (map['16006'] && !map['6006']) {
    map['6006'] = { ...map['16006'], id: '6006', aliases: ['16006'] };
    delete map['16006'];
  }

  // Remove internal _source field
  return Object.values(map).map(({ _source, ...rest }) => rest);
}

// ── Filter ──────────────────────────────────────────────────────────────────
function matchesFilter(college, f) {
  if (f.q) {
    const loc = { city: college.city, district: college.district, division: college.division };
    if (!matchesCollegeQuery(f.q, college.id, college.name, loc)) return false;
  }
  if (f.district) {
    const distLower = f.district.toLowerCase().trim();
    if ((college.district || '').toLowerCase() !== distLower) return false;
  }
  if (f.division) {
    const divLower = f.division.toLowerCase().trim();
    if ((college.division || '').toLowerCase() !== divLower) return false;
  }
  if (f.branch) {
    const branchFilter = cleanBranchName(f.branch).toLowerCase();
    const hasBranch = (college.courses || []).some(c => {
      return cleanBranchName(c).toLowerCase().includes(branchFilter);
    });
    if (!hasBranch) return false;
  }
  return true;
}

// ── GET /api/colleges ────────────────────────────────────────────────────────
const getColleges = async (req, res) => {
  try {
    const now = Date.now();
    if (!cachedColleges || now - lastCacheTime > CACHE_TTL_MS) {
      const jeeConn = req.app.locals.jeeConn;
      const [cetColleges, jeeColleges] = await Promise.all([
        getDistinctCollegesFromCet(),
        getDistinctCollegesFromJee(jeeConn),
      ]);
      cachedColleges = mergeColleges(cetColleges, jeeColleges);
      lastCacheTime = now;
    }

    let colleges = cachedColleges;

    // Apply query filters
    const f = req.query;
    if (f.q || f.branch || f.district || f.division) {
      colleges = colleges.filter(c => matchesFilter(c, f));
    }

    res.json(colleges);
  } catch (err) {
    console.error('[getColleges]', err);
    res.status(500).json({ message: err.message });
  }
};

// ── GET /api/colleges/:id ────────────────────────────────────────────────────
const getCollegeById = async (req, res) => {
  try {
    const targetId = normalizeCollegeCode(req.params.id);
    const aliases = getCodeAliases(targetId);
    const queryCodes = Array.from(new Set(aliases.flatMap(a => [a, a.padStart(5, '0')])));
    const jeeConn = req.app.locals.jeeConn;

    // If cached, return from cache immediately!
    if (cachedColleges) {
      const found = cachedColleges.find(c => c.id === targetId || aliases.includes(c.id) || (c.aliases && c.aliases.some(a => aliases.includes(a))));
      if (found) return res.json(found);
    }

    // Fast indexed match via find
    const cetDocs = await CetCutoff.find({
      'records.college_code': { $in: queryCodes }
    }).lean();

    if (cetDocs && cetDocs.length > 0) {
      let name = '', status = '', univ = '';
      const courses = new Set();
      for (const d of cetDocs) {
        for (const r of d.records) {
          if (aliases.includes(normalizeCollegeCode(r.college_code))) {
            name = name || r.college_name;
            status = status || r.college_status;
            univ = univ || r.home_university;
            if (r.course_name) courses.add(r.course_name);
          }
        }
      }
      const loc = resolveLocation(name, targetId);
      const min = extractMinorityDetails(status);
      return res.json({
        id: targetId,
        name: name || '',
        city: loc.city || '',
        district: loc.district || '',
        division: loc.division || '',
        location: formatLocationDisplay(loc.city, loc.district),
        type: inferCollegeType(status),
        university: loc.university || univ || '',
        established: loc.established || 0,
        courses: Array.from(new Set(Array.from(courses).map(cleanBranchName).filter(Boolean))).sort(),
        isMinority: min.isMinority,
        minority: min.minority,
        status: min.statusText,
      });
    }

    // Try JEE DB
    const JeeCutoff = jeeConn.model('JeeCutoff', jeeCutoffSchema, 'JEE_cutoffs');
    const jeeDocs = await JeeCutoff.find({
      'records.college_code': { $in: queryCodes }
    }).lean();

    if (jeeDocs && jeeDocs.length > 0) {
      let name = '';
      const courses = new Set();
      for (const d of jeeDocs) {
        for (const r of d.records) {
          if (aliases.includes(normalizeCollegeCode(r.college_code))) {
            name = name || r.college_name;
            if (r.course_name) courses.add(r.course_name);
          }
        }
      }
      const loc = resolveLocation(name, targetId);
      return res.json({
        id: targetId,
        name: name || '',
        city: loc.city || '',
        district: loc.district || '',
        division: loc.division || '',
        location: formatLocationDisplay(loc.city, loc.district),
        type: 'Private',
        university: loc.university || '',
        established: loc.established || 0,
        courses: Array.from(courses).filter(Boolean),
      });
    }

    res.status(404).json({ message: 'College not found' });
  } catch (err) {
    console.error('[getCollegeById]', err);
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getColleges, getCollegeById };
