// MOCK DATA — sample records for UI development / backend-unreachable fallback only.
// Not official cutoff data.
export type Exam = "MHT-CET" | "JEE Main";
export type Category = "OPEN" | "OBC" | "SC" | "ST" | "EWS" | "VJ/NT" | "TFWS" | "MI" | "AI";
export type SeatType = "State Level" | "Home University" | "Other Than Home University" | "All India";

export interface College {
  id: string;
  name: string;
  city: string;
  district: string;
  division?: string;
  location?: string;
  type: "Government" | "Government-Aided" | "Autonomous" | "Private";
  university: string;
  established: number;
  courses: string[];
  isMinority?: boolean;
  minority?: string;
  status?: string;
  website?: string;
}

export interface CutoffRecord {
  id: string;
  collegeId: string;
  collegeName: string;
  course: string;
  branch: string;
  category: Category;
  seatType: SeatType;
  exam: Exam;
  year: number;
  capRound: 1 | 2 | 3;
  percentile?: number;
  rank?: number;
}

export const BRANCHES = [
  "5G Communication Technology",
  "Aeronautical Engineering",
  "Agricultural Engineering",
  "Architectural Assistantship",
  "Artificial Intelligence",
  "Artificial Intelligence and Data Science",
  "Artificial Intelligence and Machine Learning",
  "Automation and Robotics",
  "Automobile Engineering",
  "Biomedical Engineering",
  "Biotechnology",
  "Biotechnology and Biochemical Engineering",
  "Chemical Engineering",
  "Chemical Technology",
  "Civil Engineering",
  "Civil Engineering (Structural Engineering)",
  "Civil Engineering and Planning",
  "Civil Engineering with Computer Application",
  "Civil and Environmental Engineering",
  "Civil and Infrastructure Engineering",
  "Cloud Computing",
  "Computer Engineering",
  "Computer Engineering (Regional Language)",
  "Computer Engineering (Software Engineering)",
  "Computer Science",
  "Computer Science and Business Systems",
  "Computer Science and Design",
  "Computer Science and Engineering",
  "Computer Science and Engineering (AI and ML)",
  "Computer Science and Engineering (Cyber Security)",
  "Computer Science and Engineering (Data Science)",
  "Computer Science and Engineering (IoT and Cyber Security)",
  "Computer Science and Engineering (IoT)",
  "Computer Science and Information Technology",
  "Computer Science and Social Sciences",
  "Computer Science and Technology",
  "Computer Technology",
  "Cyber Security",
  "Data Engineering",
  "Data Science",
  "Dyestuff Technology",
  "Electrical Engineering",
  "Electrical and Computer Engineering",
  "Electrical and Electronics Engineering",
  "Electronics Engineering",
  "Electronics Engineering (VLSI Design and Technology)",
  "Electronics and Biomedical Engineering",
  "Electronics and Communication (Advanced Communication Technology)",
  "Electronics and Communication Engineering",
  "Electronics and Communication Engineering (Bio-Medical Engineering)",
  "Electronics and Communication Engineering (Industry Integrated)",
  "Electronics and Computer Engineering",
  "Electronics and Computer Science",
  "Electronics and Telecommunication Engineering",
  "Fashion Technology",
  "Fibres and Textile Processing Technology",
  "Fire Engineering",
  "Food Engineering",
  "Food Engineering and Technology",
  "Food Technology",
  "Food Technology and Management",
  "Industrial IOT",
  "Information Technology",
  "Instrumentation Engineering",
  "Instrumentation and Control Engineering",
  "Internet of Things (IoT)",
  "Logistics",
  "Man Made Textile Technology",
  "Manufacturing Science and Engineering",
  "Manufacturing Technology",
  "Mechanical Engineering",
  "Mechanical Engineering Automobile",
  "Mechanical Engineering[Sandwich]",
  "Mechanical and Automation Engineering",
  "Mechanical and Mechatronics Engineering",
  "Mechanical and Mechatronics Engineering (Additive Manufacturing)",
  "Mechanical and Rail Engineering",
  "Mechatronics Engineering",
  "Metallurgical Engineering",
  "Metallurgy and Material Technology",
  "Mining Engineering",
  "Nano Science and Technology",
  "Oil Fats and Waxes Technology",
  "Oil Technology",
  "Oil and Paints Technology",
  "Oil, Oleochemicals and Surfactants Technology",
  "Paints Technology",
  "Paper and Pulp Technology",
  "Petro Chemical Engineering",
  "Pharmaceutical Engineering",
  "Pharmaceutical and Fine Chemical Technology",
  "Pharmaceuticals Chemistry and Technology",
  "Plastic Technology",
  "Plastic and Polymer Engineering",
  "Polymer Engineering and Technology",
  "Printing Technology",
  "Printing and Packaging Technology",
  "Production Engineering",
  "Production Engineering[Sandwich]",
  "Robotics and Artificial Intelligence",
  "Robotics and Automation",
  "Safety and Fire Engineering",
  "Structural Engineering",
  "Surface Coating Technology",
  "Technical Textiles",
  "Textile Chemistry",
  "Textile Engineering / Technology",
  "Textile Technology",
  "VLSI Design and Embedded Systems",
  "VLSI Design and Technology",
];

export const MAHA_DIVISIONS = [
  "Pune Division",
  "Konkan Division",
  "Nashik Division",
  "Chhatrapati Sambhajinagar Division",
  "Amravati Division",
  "Nagpur Division",
];

export const MAHA_DISTRICTS = [
  "Pune", "Mumbai", "Thane", "Nagpur", "Nashik", "Chhatrapati Sambhajinagar",
  "Kolhapur", "Sangli", "Satara", "Solapur", "Amravati", "Nanded", "Jalgaon",
  "Ahmednagar", "Akola", "Latur", "Raigad", "Palghar", "Ratnagiri", "Buldhana",
  "Yavatmal", "Chandrapur", "Dhule", "Wardha", "Jalna", "Beed", "Parbhani",
  "Dharashiv", "Washim", "Bhandara", "Gondia", "Gadchiroli", "Hingoli", "Nandurbar", "Sindhudurg"
];
export const CATEGORIES: Category[] = ["OPEN", "OBC", "SC", "ST", "EWS", "VJ/NT", "TFWS", "MI", "AI"];

export const CATEGORY_LABELS: Record<string, string> = {
  OPEN: "Open (General)",
  OBC: "OBC (Other Backward Class)",
  SC: "SC (Scheduled Caste)",
  ST: "ST (Scheduled Tribe)",
  EWS: "EWS (Economically Weaker Section)",
  "VJ/NT": "VJ / NT (Vimukta Jati & Nomadic Tribes)",
  TFWS: "TFWS (Tuition Fee Waiver)",
  MI: "Minority (Jain / Muslim / Linguistic)",
  AI: "All India (JEE Main)",
};

export const CATEGORY_OPTIONS = [
  { value: "OPEN", label: "Open (General)" },
  { value: "OBC", label: "OBC (Other Backward Class)" },
  { value: "SC", label: "SC (Scheduled Caste)" },
  { value: "ST", label: "ST (Scheduled Tribe)" },
  { value: "EWS", label: "EWS (Economically Weaker Section)" },
  { value: "VJ/NT", label: "VJ / NT (Nomadic Tribes)" },
  { value: "TFWS", label: "TFWS (Tuition Fee Waiver)" },
  { value: "MI", label: "Minority (Jain / Muslim / Linguistic)" },
  { value: "AI", label: "All India (JEE Main)" },
];

export const CAP_ROUND_OPTIONS = [
  { value: 1, label: "CAP Round 1" },
  { value: 2, label: "CAP Round 2" },
  { value: 3, label: "CAP Round 3" },
  { value: 4, label: "CAP Round 4" },
];

export function cleanBranchName(s: string): string {
  if (!s) return "";
  let b = String(s).trim();
  b = b.replace(/&/g, " and ");
  b = b.replace(/\bengg\.?\b/gi, "Engineering");
  b = b.replace(/Artificial Intelligence\s*\(\s*AI\s*\)\s*and\s*Data Science/gi, "Artificial Intelligence and Data Science");
  b = b.replace(/Artificial Intelligence\s*\(\s*AI\s*\)\s*and\s*Machine Learning/gi, "Artificial Intelligence and Machine Learning");
  b = b.replace(/Computer Science and Engineering\s*\(Artificial Intelligence and Machine Learning\)/gi, "Computer Science and Engineering (AI and ML)");
  b = b.replace(/Computer Science and Engineering\s*\(Artificial/gi, "Computer Science and Engineering");
  b = b.replace(/Computer Science and Engineering\s*\(Cyber\b(?!\s*Security\))/gi, "Computer Science and Engineering (Cyber Security)");
  b = b.replace(/Computer Science and Engineering\(Cyber Security\)/gi, "Computer Science and Engineering (Cyber Security)");
  b = b.replace(/Computer Science and Engineering\(Data Science\)/gi, "Computer Science and Engineering (Data Science)");
  b = b.replace(/Computer Science and Engineering\s*\(Internet of\b(?!\s*Things)/gi, "Computer Science and Engineering (IoT)");
  b = b.replace(/Computer Science and Engineering\s*\(Internet of Things and Cyber Security Including Block Chain\b/gi, "Computer Science and Engineering (IoT and Cyber Security)");
  b = b.replace(/Computer Science and Engineering Intelligence and Data Science\)?/gi, "Computer Science and Engineering (Data Science)");
  b = b.replace(/Computer Science and Engineering Intelligence\)?/gi, "Computer Science and Engineering (AI and ML)");
  b = b.replace(/Electronics and Communication\(Advanced Communication Technology\)/gi, "Electronics and Communication (Advanced Communication Technology)");
  b = b.replace(/Electronics and Communication\(Advanced\b/gi, "Electronics and Communication (Advanced Communication Technology)");
  b = b.replace(/^ELECTRONICS and COMMUNICATION$/i, "Electronics and Communication Engineering");
  b = b.replace(/ELECTRONICS and COMMUNICATION ENGINEERING \(BIO-MEDICAL ENGINEERING\)/gi, "Electronics and Communication Engineering (Bio-Medical Engineering)");
  b = b.replace(/Electronics Engineering\s*\(\s*VLSI Design and\s*Technology\)?/gi, "Electronics Engineering (VLSI Design and Technology)");
  b = b.replace(/Electronics Engineering\s*\(\s*VLSI Design and$/gi, "Electronics Engineering (VLSI Design and Technology)");
  b = b.replace(/^Electronics and Telecommunication$/i, "Electronics and Telecommunication Engineering");
  b = b.replace(/\bBio Medical Engineering\b/gi, "Biomedical Engineering");
  b = b.replace(/\bBio Technology\b/gi, "Biotechnology");
  b = b.replace(/Electrical Engg\[Electronics and Power\]/gi, "Electrical Engineering");
  b = b.replace(/Electrical Engineering\s*\[?\(?Electronics and Power\)?\]?/gi, "Electrical Engineering");
  b = b.replace(/Electrical Engineering\s*\[?\(?Electrical and Power\)?\]?/gi, "Electrical Engineering");
  b = b.replace(/Electrical,?\s*Electronics and Power(?:\s*Engineering)?/gi, "Electrical and Electronics Engineering");
  b = b.replace(/Mechanical\s*and\s*Automation Engineering/gi, "Mechanical and Automation Engineering");
  b = b.replace(/MECHANICAL and RAIL ENGINEERING/gi, "Mechanical and Rail Engineering");
  b = b.replace(/Oil,Oleochemicals and Surfactants Technology/gi, "Oil, Oleochemicals and Surfactants Technology");
  b = b.replace(/Printing and Packing Technology/gi, "Printing and Packaging Technology");
  b = b.replace(/^VLSI$/i, "VLSI Design and Technology");
  b = b.replace(/^5G$/i, "5G Communication Technology");
  b = b.replace(/\s+/g, " ").trim();

  return b.split(" ").map((w) => {
    const l = w.toLowerCase();
    if (["and", "in", "of", "for", "with"].includes(l)) return l;
    if (["ai", "ml", "ds", "iot", "it", "cs", "cse", "vlsi", "5g"].includes(l)) return w.toUpperCase();
    return w.charAt(0).toUpperCase() + w.slice(1);
  }).join(" ");
}

export const COLLEGE_ALIASES: Record<string, string[]> = {
  wit: ["6265"],
  pict: ["6271"],
  coep: ["6006", "16006"],
  vjti: ["3012"],
  spce: ["3014"],
  spit: ["3215"],
  wce: ["6007"],
  "walchand sangli": ["6007"],
  "walchand solapur": ["6265"],
  pccoe: ["6175"],
  vit: ["6273"],
  viit: ["6284"],
  djsce: ["3199"],
  "dj sanghvi": ["3199"],
  tsec: ["3182"],
  thadomal: ["3182"],
  somaiya: ["3209", "3036"],
  kjsit: ["3209"],
  rait: ["3188"],
  sies: ["3211"],
  dbit: ["3208"],
  frcrce: ["3184", "3197"],
  "father agnel": ["3184", "3197"],
  orchid: ["6223"],
  sveri: ["6220"],
  rit: ["6008"],
  pvpit: ["6267"],
  adcet: ["6283"],
  sbgi: ["6797"],
  "sanjay bhokare": ["6797"],
  gcoea: ["1002"],
  "gcoe amravati": ["1002"],
  gcoek: ["6005"],
  "gcoe karad": ["6005"],
  geca: ["2008"],
  "gcoe jalgaon": ["5004"],
  "gcoe nagpur": ["4025"],
  "gcoe chandrapur": ["4025"],
  "gcoe yavatmal": ["1012"],
  cummins: ["6276"],
  sinhgad: ["6177", "6178", "6262", "6264"],
  dyp: ["6272", "6277"],
  "dy patil": ["6272", "6277"],
  jspm: ["6141", "6145"],
  "shah and anchor": ["3148"],
  sakec: ["3148"],
  thakur: ["3176", "3143"],
  tcet: ["3176"],
  rizvi: ["3201"],
  "saboo siddik": ["3183"],
  anjuman: ["3183"],
  pillai: ["3207"],
};

export function matchesCollegeQuery(qText: string, college: { id: string; name: string; city?: string; district?: string; division?: string }): boolean {
  if (!qText) return true;
  const q = qText.toLowerCase().trim();
  const code = college.id.replace(/^0+/, "");

  if (code.includes(q)) return true;
  if (college.name.toLowerCase().includes(q)) return true;
  if (college.city && college.city.toLowerCase().includes(q)) return true;
  if (college.district && college.district.toLowerCase().includes(q)) return true;
  if (college.division && college.division.toLowerCase().includes(q)) return true;

  if (COLLEGE_ALIASES[q]?.includes(code)) return true;
  for (const [alias, codes] of Object.entries(COLLEGE_ALIASES)) {
    if (q.includes(alias) && codes.includes(code)) return true;
  }
  return false;
}

export const SEAT_TYPES: SeatType[] = ["State Level", "Home University", "Other Than Home University", "All India"];
export const EXAMS: Exam[] = ["MHT-CET", "JEE Main"];
// Years reflect actual data range in the DB (2023-24 to 2026-27)
export const YEARS = [2026, 2025, 2024, 2023];
export const COURSES = ["B.E.", "B.Tech"];

export const COLLEGES: College[] = [
  { id: "6006", name: "COEP Technological University", city: "Pune", district: "Pune", type: "Autonomous", university: "COEP Tech", established: 1854, courses: ["B.Tech"] },
  { id: "6271", name: "Pune Institute of Computer Technology", city: "Pune", district: "Pune", type: "Private", university: "SPPU", established: 1983, courses: ["B.E."] },
  { id: "1002", name: "Government College of Engineering, Amravati", city: "Amravati", district: "Amravati", type: "Government", university: "Amravati University", established: 1964, courses: ["B.Tech"] },
];

const BASE: Record<string, number> = { "6006": 99.6, "6271": 98.9, "1002": 94.5 };
const BRANCH_DROP = [0, 0.4, 1.3, 3.2, 5.1, 4.0];
const CAT_DROP: Record<Category, number> = { OPEN: 0, EWS: 0.6, OBC: 1.1, "VJ/NT": 2.4, SC: 5.5, ST: 10.5, TFWS: -0.5, MI: 1.5, AI: 0.2 };

function build(): CutoffRecord[] {
  const out: CutoffRecord[] = [];
  for (const c of COLLEGES) {
    BRANCHES.forEach((branch, bi) => {
      for (const year of YEARS) {
        for (const category of ["OPEN", "OBC", "SC", "EWS"] as Category[]) {
          for (const capRound of [1, 2] as const) {
            const p = (BASE[c.id] ?? 90) - (BRANCH_DROP[bi] ?? 0) - CAT_DROP[category] - (2026 - year) * 0.25 - (capRound - 1) * 0.35;
            const percentile = Math.max(40, Math.round(p * 100) / 100);
            out.push({
              id: `${c.id}-${bi}-${year}-${category}-${capRound}`,
              collegeId: c.id,
              collegeName: c.name,
              course: c.courses[0] ?? "B.E.",
              branch,
              category,
              seatType: "State Level",
              exam: "MHT-CET",
              year,
              capRound,
              percentile,
              rank: Math.round((100 - percentile) * 3000) + 50,
            });
          }
        }
      }
    });
  }
  return out;
}

export const CUTOFFS: CutoffRecord[] = build();
