/**
 * branches.js — Centralized branch normalizer and alias search for Maharashtra Admissions.
 */

function cleanBranchName(s) {
  if (!s) return '';
  let b = String(s).trim();
  b = b.replace(/&/g, ' and ');
  b = b.replace(/\bengg\.?\b/gi, 'Engineering');
  b = b.replace(/Artificial Intelligence\s*\(\s*AI\s*\)\s*and\s*Data Science/gi, 'Artificial Intelligence and Data Science');
  b = b.replace(/Artificial Intelligence\s*\(\s*AI\s*\)\s*and\s*Machine Learning/gi, 'Artificial Intelligence and Machine Learning');
  b = b.replace(/Computer Science and Engineering\s*\(Artificial Intelligence and Machine Learning\)/gi, 'Computer Science and Engineering (AI and ML)');
  b = b.replace(/Computer Science and Engineering\s*\(Artificial/gi, 'Computer Science and Engineering');
  b = b.replace(/Computer Science and Engineering\s*\(Cyber\b(?!\s*Security\))/gi, 'Computer Science and Engineering (Cyber Security)');
  b = b.replace(/Computer Science and Engineering\(Cyber Security\)/gi, 'Computer Science and Engineering (Cyber Security)');
  b = b.replace(/Computer Science and Engineering\(Data Science\)/gi, 'Computer Science and Engineering (Data Science)');
  b = b.replace(/Computer Science and Engineering\s*\(Internet of\b(?!\s*Things)/gi, 'Computer Science and Engineering (IoT)');
  b = b.replace(/Computer Science and Engineering\s*\(Internet of Things and Cyber Security Including Block Chain\b/gi, 'Computer Science and Engineering (IoT and Cyber Security)');
  b = b.replace(/Computer Science and Engineering Intelligence and Data Science\)?/gi, 'Computer Science and Engineering (Data Science)');
  b = b.replace(/Computer Science and Engineering Intelligence\)?/gi, 'Computer Science and Engineering (AI and ML)');
  b = b.replace(/Electronics and Communication\(Advanced Communication Technology\)/gi, 'Electronics and Communication (Advanced Communication Technology)');
  b = b.replace(/Electronics and Communication\(Advanced\b/gi, 'Electronics and Communication (Advanced Communication Technology)');
  b = b.replace(/^ELECTRONICS and COMMUNICATION$/i, 'Electronics and Communication Engineering');
  b = b.replace(/ELECTRONICS and COMMUNICATION ENGINEERING \(BIO-MEDICAL ENGINEERING\)/gi, 'Electronics and Communication Engineering (Bio-Medical Engineering)');
  b = b.replace(/Electronics Engineering\s*\(\s*VLSI Design and\s*Technology\)?/gi, 'Electronics Engineering (VLSI Design and Technology)');
  b = b.replace(/Electronics Engineering\s*\(\s*VLSI Design and$/gi, 'Electronics Engineering (VLSI Design and Technology)');
  b = b.replace(/^Electronics and Telecommunication$/i, 'Electronics and Telecommunication Engineering');
  b = b.replace(/\bBio Medical Engineering\b/gi, 'Biomedical Engineering');
  b = b.replace(/\bBio Technology\b/gi, 'Biotechnology');
  b = b.replace(/Electrical Engg\[Electronics and Power\]/gi, 'Electrical Engineering');
  b = b.replace(/Electrical Engineering\s*\[?\(?Electronics and Power\)?\]?/gi, 'Electrical Engineering');
  b = b.replace(/Electrical Engineering\s*\[?\(?Electrical and Power\)?\]?/gi, 'Electrical Engineering');
  b = b.replace(/Electrical,?\s*Electronics and Power(?:\s*Engineering)?/gi, 'Electrical and Electronics Engineering');
  b = b.replace(/Mechanical\s*and\s*Automation Engineering/gi, 'Mechanical and Automation Engineering');
  b = b.replace(/MECHANICAL and RAIL ENGINEERING/gi, 'Mechanical and Rail Engineering');
  b = b.replace(/Oil,Oleochemicals and Surfactants Technology/gi, 'Oil, Oleochemicals and Surfactants Technology');
  b = b.replace(/Printing and Packing Technology/gi, 'Printing and Packaging Technology');
  b = b.replace(/^VLSI$/i, 'VLSI Design and Technology');
  b = b.replace(/^5G$/i, '5G Communication Technology');
  b = b.replace(/\s+/g, ' ').trim();

  return b.split(' ').map(w => {
    const l = w.toLowerCase();
    if (['and', 'in', 'of', 'for', 'with'].includes(l)) return l;
    if (['ai', 'ml', 'ds', 'iot', 'it', 'cs', 'cse', 'vlsi', '5g'].includes(l)) return w.toUpperCase();
    return w.charAt(0).toUpperCase() + w.slice(1);
  }).join(' ');
}

// Master list of all major engineering disciplines across Maharashtra colleges
const POPULAR_BRANCHES = [
  'Computer Engineering',
  'Computer Science and Engineering',
  'Information Technology',
  'Artificial Intelligence and Data Science',
  'Artificial Intelligence and Machine Learning',
  'Computer Science and Engineering (Data Science)',
  'Computer Science and Engineering (Cyber Security)',
  'Computer Science and Engineering (IoT)',
  'Computer Science and Business Systems',
  'Computer Science and Design',
  'Electronics and Telecommunication Engineering',
  'Electronics and Communication Engineering',
  'Electronics and Computer Engineering',
  'Electrical Engineering',
  'Mechanical Engineering',
  'Mechanical and Automation Engineering',
  'Mechatronics Engineering',
  'Automation and Robotics',
  'Civil Engineering',
  'Chemical Engineering',
  'Biotechnology',
  'Biomedical Engineering',
  'Automobile Engineering',
  'Production Engineering',
  'Aeronautical Engineering',
  'Agricultural Engineering',
  'Instrumentation and Control Engineering',
  'Instrumentation Engineering',
  'Metallurgical Engineering',
  'Mining Engineering',
  'Food Technology',
  'Food Engineering and Technology',
  'Plastic and Polymer Engineering',
  'Polymer Engineering and Technology',
  'Printing and Packaging Technology',
  'Textile Engineering / Technology',
  'Textile Technology',
  'VLSI Design and Technology',
  'Safety and Fire Engineering',
  'Petro Chemical Engineering',
  'Oil, Oleochemicals and Surfactants Technology',
  'Dyestuff Technology',
  'Pharmaceuticals Chemistry and Technology',
  'Civil and Infrastructure Engineering',
  'Civil and Environmental Engineering',
  'Data Science',
  'Cyber Security',
];

// Well-known Maharashtra college abbreviations and aliases
const COLLEGE_ALIASES = {
  'wit': ['6265'],
  'pict': ['6271'],
  'coep': ['6006', '16006'],
  'vjti': ['3012'],
  'spce': ['3014'],
  'spit': ['3215'],
  'wce': ['6007'],
  'walchand sangli': ['6007'],
  'walchand solapur': ['6265'],
  'pccoe': ['6175'],
  'vit': ['6273'],
  'viit': ['6284'],
  'djsce': ['3199'],
  'dj sanghvi': ['3199'],
  'tsec': ['3182'],
  'thadomal': ['3182'],
  'somaiya': ['3209', '3036'],
  'kjsit': ['3209'],
  'rait': ['3188'],
  'sies': ['3211'],
  'dbit': ['3208'],
  'frcrce': ['3184', '3197'],
  'father agnel': ['3184', '3197'],
  'orchid': ['6223'],
  'sveri': ['6220'],
  'rit': ['6008'],
  'pvpit': ['6267'],
  'adcet': ['6283'],
  'sbgi': ['6797'],
  'sanjay bhokare': ['6797'],
  'gcoea': ['1002'],
  'gcoe amravati': ['1002'],
  'gcoek': ['6005'],
  'gcoe karad': ['6005'],
  'geca': ['2008'],
  'gcoe jalgaon': ['5004'],
  'gcoe nagpur': ['4025'],
  'gcoe chandrapur': ['4025'],
  'gcoe yavatmal': ['1012'],
  'cummins': ['6276'],
  'sinhgad': ['6177', '6178', '6262', '6264'],
  'dyp': ['6272', '6277'],
  'dy patil': ['6272', '6277'],
  'jspm': ['6141', '6145'],
  'shah and anchor': ['3148'],
  'sakec': ['3148'],
  'thakur': ['3176', '3143'],
  'tcet': ['3176'],
  'rizvi': ['3201'],
  'saboo siddik': ['3183'],
  'anjuman': ['3183'],
  'pillai': ['3207'],
};

/**
 * Checks if search text `q` matches a college's code, name, location, or aliases.
 */
function matchesCollegeQuery(qText, collegeCode, collegeName, loc) {
  if (!qText) return true;
  const q = qText.toLowerCase().trim();
  const code = String(collegeCode).replace(/^0+/, '');

  // Exact code match
  if (code.includes(q)) return true;

  // Direct name match
  const cName = (collegeName || '').toLowerCase();
  if (cName.includes(q)) return true;

  // Location match
  if (loc) {
    if (loc.city && loc.city.toLowerCase().includes(q)) return true;
    if (loc.district && loc.district.toLowerCase().includes(q)) return true;
    if (loc.division && loc.division.toLowerCase().includes(q)) return true;
  }

  // Alias / Abbreviation match
  if (COLLEGE_ALIASES[q] && COLLEGE_ALIASES[q].includes(code)) {
    return true;
  }
  for (const [alias, codes] of Object.entries(COLLEGE_ALIASES)) {
    if (q.includes(alias) && codes.includes(code)) return true;
  }

  return false;
}

module.exports = {
  cleanBranchName,
  matchesCollegeQuery,
  COLLEGE_ALIASES,
  POPULAR_BRANCHES,
};
