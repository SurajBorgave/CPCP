/**
 * mapping.js — Parameter translation layer between the frontend API contract
 * and the raw MongoDB data formats.
 *
 * Frontend uses simple, human-readable values.
 * The database stores government-encoded strings.
 */

// ── Year mapping ────────────────────────────────────────────────────────────
// Frontend: integer year (e.g. 2024)
// Database: academic year string (e.g. "2024-25")
// Rule: year N → "N-(N+1 last 2 digits)"
function yearToAcademic(year) {
  if (!year) return undefined;
  const y = parseInt(year, 10);
  if (isNaN(y)) return undefined;
  const next = (y + 1) % 100;
  return `${y}-${String(next).padStart(2, '0')}`;
}

// Reverse: "2024-25" → 2024
function academicToYear(academic) {
  if (!academic) return undefined;
  return parseInt(academic.split('-')[0], 10);
}

// ── Round mapping ───────────────────────────────────────────────────────────
// Frontend: integer 1, 2, 3, 4
// Database: Roman numeral string "I", "II", "III", "IV"
const ROUND_TO_ROMAN = { 1: 'I', 2: 'II', 3: 'III', 4: 'IV' };
const ROMAN_TO_ROUND = { I: 1, II: 2, III: 3, IV: 4 };

function roundToRoman(round) {
  if (!round) return undefined;
  return ROUND_TO_ROMAN[parseInt(round, 10)] || undefined;
}

function romanToRound(roman) {
  if (!roman) return undefined;
  return ROMAN_TO_ROUND[String(roman).toUpperCase()] || undefined;
}

// ── Category mapping ────────────────────────────────────────────────────────
// Frontend category → array of DB seat_category codes it maps to.
// Suffix patterns:
//   G = Government/State quota, L = Local (Linguistic Minority)
//   OPEN/OBC/SC/ST/SEBC/VJ/NT1/NT2/NT3/EWS
//   S = State Level, H = Home University, O = Other Than Home University
//   DEF = Defence quota, PWD = Persons with Disabilities, TFWS = Tuition Fee Waiver
//   MI = Minority Institute, ORPHAN = Orphan category, EWS = Economically Weaker Section
const CATEGORY_MAP = {
  'OPEN':   ['GOPENS', 'GOPEN', 'GOPENH', 'GOPENO', 'LOPENS', 'LOPEN', 'LOPENH', 'LOPENO',
             'DEFOPENS', 'PWDOPENS', 'PWDOPENH', 'ORPHAN', 'ORPHANN', 'ORPHANI'],
  'OBC':    ['GOBCS', 'GOBCH', 'GOBCO', 'LOBCS', 'LOBCH', 'LOBCO',
             'DEFOBCS', 'DEFROBCS', 'PWDOBCS', 'PWDOBCH', 'PWDROBCS', 'PWDROBCH',
             'PWDROBC S', 'PWDROBC H',
             'GSEBC', 'GSEBCS', 'GSEBCH', 'GSEBCO', 'LSEBCS', 'LSEBCH', 'LSEBCO',
             'DEFSEBCS', 'DEFRSEBC', 'DEFRSEBCS', 'DEFRSEBCH', 'DEFRSEBC S',
             'PWDSEBCS', 'PWDSEBCH', 'PWDRSEBC', 'PWDRSEBCS', 'PWDRSEBCH', 'PWDRSEBC S', 'PWDRSEBC H'],
  'SC':     ['GSCS', 'GSCH', 'GSCO', 'LSCS', 'LSCH', 'LSCO',
             'DEFSCS', 'DEFRSC', 'DEFRSCS', 'DEFRSCSN',
             'PWDSCS', 'PWDSCH', 'PWDRSC', 'PWDRSCS', 'PWDRSCH'],
  'ST':     ['GSTS', 'GSTH', 'GSTO', 'LSTS', 'LSTH', 'LSTO',
             'DEFSTS', 'DEFRSTS', 'PWDSTS', 'PWDRST', 'PWDRSTS', 'PWDRSTH'],
  'VJ/NT':  ['GVJS', 'GVJH', 'GVJO', 'LVJS', 'LVJH', 'LVJO',
             'GNT1S', 'GNT1H', 'GNT1O', 'GNT2S', 'GNT2H', 'GNT2O', 'GNT3S', 'GNT3H', 'GNT3O',
             'LNT1S', 'LNT1H', 'LNT1O', 'LNT2S', 'LNT2H', 'LNT2O', 'LNT3S', 'LNT3H', 'LNT3O',
             'DEFNT2S', 'DEFNT3S', 'DEFRVJS', 'DEFRNTS', 'DEFRNT1S', 'DEFRNT2S', 'DEFRNT3S',
             'PWDNT2S', 'PWDNT3S', 'PWDRNTS', 'PWDRNT1S', 'PWDRNT2S', 'PWDRNT3S', 'PWDRNT2H',
             'PWDRVJS'],
  'EWS':    ['EWS', 'EWSS', 'EWSH', 'EWSO'],
  'TFWS':   ['TFWS'],
  'MI':     ['MI', 'MINORITY', 'LMI', 'GMI'],
  'AI':     ['AI'],   // JEE All India category
};

// Reverse map: DB code → frontend category
const DB_TO_FRONTEND_CATEGORY = {};
for (const [frontend, codes] of Object.entries(CATEGORY_MAP)) {
  for (const code of codes) {
    DB_TO_FRONTEND_CATEGORY[code.replace(/\s+/g, '').toUpperCase()] = frontend;
  }
}

// Returns the array of DB codes for a given frontend category (or undefined if not found)
function categoryToDbCodes(category) {
  if (!category) return undefined;
  const upper = String(category).trim().toUpperCase();
  if (upper === 'MI' || upper.includes('MINORITY') || upper.includes('JAIN')) return CATEGORY_MAP['MI'];
  if (upper === 'AI' || upper.includes('ALL INDIA')) return CATEGORY_MAP['AI'];
  if (upper === 'TFWS' || upper.includes('WAIVER')) return CATEGORY_MAP['TFWS'];
  return CATEGORY_MAP[category] || CATEGORY_MAP[upper] || undefined;
}

// Returns the frontend category name for a DB code
function dbCodeToCategory(dbCode) {
  if (!dbCode) return 'OPEN';
  const cleaned = String(dbCode).trim().replace(/\s+/g, '').toUpperCase();
  if (cleaned === 'AI') return 'AI';
  if (cleaned === 'MI' || cleaned.includes('MINORITY')) return 'MI';
  if (cleaned.includes('TFWS')) return 'TFWS';
  if (DB_TO_FRONTEND_CATEGORY[cleaned]) return DB_TO_FRONTEND_CATEGORY[cleaned];
  // Robust heuristics for any unlisted or combined codes
  if (cleaned.includes('SEBC') || cleaned.includes('OBC')) return 'OBC';
  if (cleaned.includes('SC')) return 'SC';
  if (cleaned.includes('ST')) return 'ST';
  if (cleaned.includes('NT') || cleaned.includes('VJ')) return 'VJ/NT';
  if (cleaned.includes('EWS')) return 'EWS';
  if (cleaned.includes('OPEN') || cleaned.includes('ORPHAN')) return 'OPEN';
  return 'OPEN';
}

// ── Seat type mapping ────────────────────────────────────────────────────────
// Frontend values (from mock-data.ts):
//   "State Level" | "Home University" | "Other Than Home University" | "All India"
// Database suffix: S = State Level, H = Home University, O = Other Than Home University
function seatTypeToDbPattern(seatType) {
  if (!seatType) return undefined;
  const st = seatType.toLowerCase();
  if (st === 'state level') return 'State Level';
  if (st === 'home university') return 'Home University';
  if (st === 'other than home university') return 'Other Than Home University';
  if (st === 'all india') return 'AI';
  return seatType;
}

// ── Exam mapping ────────────────────────────────────────────────────────────
// Frontend: "MHT-CET" | "JEE Main"
// CET DB:   "MHT-CET"
// JEE DB:   "JEE(Main)"
function frontendExamToDb(exam) {
  if (!exam) return undefined;
  const s = String(exam).trim().toLowerCase();
  if (s.includes('jee')) return 'JEE(Main)';
  if (s.includes('cet')) return 'MHT-CET';
  return exam;
}

function dbExamToFrontend(exam) {
  if (!exam) return exam;
  const s = String(exam).trim().toLowerCase();
  if (s.includes('jee')) return 'JEE Main';
  if (s.includes('cet')) return 'MHT-CET';
  return exam;
}

// ── College code normalisation ───────────────────────────────────────────────
// Strip leading zeros; "01002" → "1002", "6006" → "6006"
function normalizeCollegeCode(code) {
  if (code == null) return '';
  return String(code).replace(/^0+/, '') || '0';
}

// Bidirectional code aliasing (e.g. COEP Technological University was 6006, now 16006)
const CODE_ALIASES = {
  '6006': ['6006', '16006'],
  '16006': ['6006', '16006'],
};

function getCodeAliases(code) {
  const norm = normalizeCollegeCode(code);
  return CODE_ALIASES[norm] || [norm];
}

// ── College type inference ───────────────────────────────────────────────────
// Derive a human-readable type from college_status field
function inferCollegeType(collegeStatus) {
  if (!collegeStatus) return 'Private';
  const s = collegeStatus.toLowerCase();
  if (s.includes('government autonomous') || s.includes('govt autonomous')) return 'Autonomous';
  if (s.includes('government') || s.includes('govt')) return 'Government';
  if (s.includes('government-aided') || s.includes('aided')) return 'Government-Aided';
  if (s.includes('autonomous')) return 'Autonomous';
  return 'Private';
}

// ── Location & University inference ─────────────────────────────────────────
const TOP_COLLEGE_LOCATIONS = {
  '16006': { city: 'Pune', district: 'Pune', established: 1854, university: 'COEP Technological University' },
  '6006':  { city: 'Pune', district: 'Pune', established: 1854, university: 'COEP Technological University' },
  '3012':  { city: 'Mumbai', district: 'Mumbai', established: 1887, university: 'Mumbai University' },
  '3014':  { city: 'Mumbai', district: 'Mumbai', established: 1962, university: 'Mumbai University' },
  '6271':  { city: 'Pune', district: 'Pune', established: 1983, university: 'Savitribai Phule Pune University' },
  '6273':  { city: 'Pune', district: 'Pune', established: 1983, university: 'Savitribai Phule Pune University' },
  '6007':  { city: 'Sangli', district: 'Sangli', established: 1947, university: 'Shivaji University' },
  '6175':  { city: 'Pune', district: 'Pune', established: 1999, university: 'Savitribai Phule Pune University' },
  '1002':  { city: 'Amravati', district: 'Amravati', established: 1964, university: 'Sant Gadge Baba Amravati University' },
  '2020':  { city: 'Chhatrapati Sambhajinagar', district: 'Chhatrapati Sambhajinagar', established: 1960, university: 'Dr. BATU' },
};

const MAHA_DISTRICTS = [
  'Mumbai', 'Pune', 'Nagpur', 'Thane', 'Nashik', 'Chhatrapati Sambhajinagar', 'Aurangabad',
  'Amravati', 'Nanded', 'Kolhapur', 'Sangli', 'Solapur', 'Jalgaon', 'Akola', 'Latur',
  'Dhule', 'Ahmednagar', 'Ahilyanagar', 'Chandrapur', 'Parbhani', 'Yavatmal', 'Satara',
  'Ratnagiri', 'Raigad', 'Beed', 'Buldhana', 'Bhandara', 'Gondia', 'Wardha', 'Gadchiroli',
  'Osmanabad', 'Dharashiv', 'Washim', 'Hingoli', 'Nandurbar', 'Sindhudurg', 'Palghar', 'Navi Mumbai'
];

function extractLocation(collegeName, collegeCode = '') {
  const norm = normalizeCollegeCode(collegeCode);
  if (TOP_COLLEGE_LOCATIONS[norm]) {
    return { ...TOP_COLLEGE_LOCATIONS[norm] };
  }
  if (!collegeName) return { city: '', district: '', established: 0, university: '' };

  const parts = collegeName.split(',').map(p => p.trim());
  let city = '';
  if (parts.length > 1) {
    let raw = parts[parts.length - 1].replace(/\.$/, '').trim();
    if (/^\d{5,6}$/.test(raw) && parts.length > 2) {
      raw = parts[parts.length - 2].replace(/\.$/, '').trim();
    }
    city = raw.replace(/^(Dist\.|District|Tal\.|Taluka|Post|At)\s*/i, '').trim();
  }

  let district = '';
  for (const d of MAHA_DISTRICTS) {
    if (collegeName.toLowerCase().includes(d.toLowerCase()) || (city && city.toLowerCase().includes(d.toLowerCase()))) {
      district = d;
      break;
    }
  }
  if (!city && district) city = district;
  if (!district && city) district = city;

  return { city, district, established: 0, university: '' };
}

module.exports = {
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
  CODE_ALIASES,
  getCodeAliases,
  inferCollegeType,
  extractLocation,
  TOP_COLLEGE_LOCATIONS,
  CATEGORY_MAP,
};
