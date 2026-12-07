/**
 * locations.js — Comprehensive Maharashtra Geography, Districts, and Divisions.
 *
 * Maharashtra has 36 districts across 6 Administrative Divisions:
 * 1. Pune Division (Paschim Maharashtra): Pune, Satara, Sangli, Kolhapur, Solapur
 * 2. Konkan Division (Mumbai Region): Mumbai, Thane, Palghar, Raigad, Ratnagiri, Sindhudurg
 * 3. Nashik Division (Khandesh / North MH): Nashik, Ahmednagar (Ahilyanagar), Jalgaon, Dhule, Nandurbar
 * 4. Chhatrapati Sambhajinagar Division (Marathwada): Chhatrapati Sambhajinagar (Aurangabad), Jalna, Beed, Parbhani, Nanded, Latur, Dharashiv (Osmanabad), Hingoli
 * 5. Amravati Division (West Vidarbha): Amravati, Akola, Yavatmal, Buldhana, Washim
 * 6. Nagpur Division (East Vidarbha): Nagpur, Wardha, Bhandara, Gondia, Chandrapur, Gadchiroli
 */

const DIVISIONS = {
  'Pune Division': ['Pune', 'Satara', 'Sangli', 'Kolhapur', 'Solapur'],
  'Konkan Division': ['Mumbai', 'Thane', 'Palghar', 'Raigad', 'Ratnagiri', 'Sindhudurg'],
  'Nashik Division': ['Nashik', 'Ahmednagar', 'Ahilyanagar', 'Jalgaon', 'Dhule', 'Nandurbar'],
  'Chhatrapati Sambhajinagar Division': [
    'Chhatrapati Sambhajinagar', 'Aurangabad', 'Jalna', 'Beed', 'Parbhani',
    'Nanded', 'Latur', 'Dharashiv', 'Osmanabad', 'Hingoli'
  ],
  'Amravati Division': ['Amravati', 'Akola', 'Yavatmal', 'Buldhana', 'Washim'],
  'Nagpur Division': ['Nagpur', 'Wardha', 'Bhandara', 'Gondia', 'Chandrapur', 'Gadchiroli'],
};

// Map each district to its division
const DISTRICT_TO_DIVISION = {};
for (const [div, dists] of Object.entries(DIVISIONS)) {
  for (const d of dists) {
    DISTRICT_TO_DIVISION[d.toLowerCase()] = div;
  }
}

// Map towns, talukas, and cities to their primary district
const TOWN_TO_DISTRICT = {
  // Sangli District
  'miraj': 'Sangli',
  'sangli': 'Sangli',
  'walchandnagar': 'Pune',
  'islampur': 'Sangli',
  'urun islampur': 'Sangli',
  'tasgaon': 'Sangli',
  'vita': 'Sangli',
  'ashta': 'Sangli',
  'kavathe mahankal': 'Sangli',
  'shirala': 'Sangli',
  'jath': 'Sangli',
  'budhgaon': 'Sangli',

  // Kolhapur District
  'kolhapur': 'Kolhapur',
  'ichalkaranji': 'Kolhapur',
  'jaysingpur': 'Kolhapur',
  'shirol': 'Kolhapur',
  'kagal': 'Kolhapur',
  'gadhinglaj': 'Kolhapur',
  'panhala': 'Kolhapur',
  'warananagar': 'Kolhapur',
  'yadrav': 'Kolhapur',
  'hatkanangale': 'Kolhapur',
  'radhanagari': 'Kolhapur',

  // Satara District
  'satara': 'Satara',
  'karad': 'Satara',
  'phaltan': 'Satara',
  'wai': 'Satara',
  'koregaon': 'Satara',
  'mahabaleshwar': 'Satara',
  'patan': 'Satara',
  'shirwal': 'Satara',
  'vaduj': 'Satara',

  // Solapur District
  'solapur': 'Solapur',
  'pandharpur': 'Solapur',
  'barshi': 'Solapur',
  'karmala': 'Solapur',
  'akkalkot': 'Solapur',
  'sangola': 'Solapur',
  'mangulwedha': 'Solapur',
  'kurduwadi': 'Solapur',

  // Pune District
  'pune': 'Pune',
  'pimpri': 'Pune',
  'chinchwad': 'Pune',
  'pimpri-chinchwad': 'Pune',
  'baramati': 'Pune',
  'talegaon': 'Pune',
  'lonavala': 'Pune',
  'shirur': 'Pune',
  'daund': 'Pune',
  'bhor': 'Pune',
  'saswad': 'Pune',
  'wagholi': 'Pune',
  'hadapsar': 'Pune',
  'alandi': 'Pune',
  'manchar': 'Pune',
  'junnar': 'Pune',
  'khed': 'Pune',
  'lavasa': 'Pune',
  'ambegaon': 'Pune',
  'someshwarnagar': 'Pune',
  'narayangaon': 'Pune',
  'bavdhan': 'Pune',
  'akurdi': 'Pune',

  // Mumbai & Suburban
  'mumbai': 'Mumbai',
  'matunga': 'Mumbai',
  'andheri': 'Mumbai',
  'bandra': 'Mumbai',
  'dadar': 'Mumbai',
  'kurla': 'Mumbai',
  'vidyavihar': 'Mumbai',
  'borivali': 'Mumbai',
  'kandivali': 'Mumbai',
  'malad': 'Mumbai',
  'goregaon': 'Mumbai',
  'sion': 'Mumbai',
  'chembur': 'Mumbai',
  'powai': 'Mumbai',
  'mulund': 'Mumbai',
  'worli': 'Mumbai',
  'mahim': 'Mumbai',

  // Thane District
  'thane': 'Thane',
  'kalyan': 'Thane',
  'dombivli': 'Thane',
  'ulhasnagar': 'Thane',
  'bhiwandi': 'Thane',
  'badlapur': 'Thane',
  'ambernath': 'Thane',
  'shahapur': 'Thane',
  'navi mumbai': 'Thane',
  'airoli': 'Thane',
  'ghansoli': 'Thane',
  'vashi': 'Thane',

  // Palghar District
  'palghar': 'Palghar',
  'vasai': 'Palghar',
  'virar': 'Palghar',
  'boisar': 'Palghar',
  'dahanu': 'Palghar',
  'wada': 'Palghar',

  // Raigad District
  'panvel': 'Raigad',
  'alibag': 'Raigad',
  'karjat': 'Raigad',
  'lonere': 'Raigad',
  'mangaon': 'Raigad',
  'mahad': 'Raigad',
  'roha': 'Raigad',
  'pen': 'Raigad',
  'khopoli': 'Raigad',
  'rasayani': 'Raigad',
  'uran': 'Raigad',

  // Ratnagiri District
  'ratnagiri': 'Ratnagiri',
  'chiplun': 'Ratnagiri',
  'dapoli': 'Ratnagiri',
  'khed': 'Ratnagiri',

  // Sindhudurg District
  'kankavli': 'Sindhudurg',
  'kudal': 'Sindhudurg',
  'sawantwadi': 'Sindhudurg',
  'malvan': 'Sindhudurg',

  // Nashik District
  'nashik': 'Nashik',
  'malegaon': 'Nashik',
  'sinnar': 'Nashik',
  'yeola': 'Nashik',
  'ozar': 'Nashik',
  'niphad': 'Nashik',
  'chandwad': 'Nashik',

  // Ahmednagar District (Ahilyanagar)
  'ahmednagar': 'Ahmednagar',
  'ahilyanagar': 'Ahmednagar',
  'sangamner': 'Ahmednagar',
  'kopargaon': 'Ahmednagar',
  'shrirampur': 'Ahmednagar',
  'loni': 'Ahmednagar',
  'rahuri': 'Ahmednagar',
  'shirdi': 'Ahmednagar',
  'shevgaon': 'Ahmednagar',
  'parner': 'Ahmednagar',

  // Jalgaon District
  'jalgaon': 'Jalgaon',
  'bhusawal': 'Jalgaon',
  'amalner': 'Jalgaon',
  'chalisgaon': 'Jalgaon',
  'jamner': 'Jalgaon',
  'faizpur': 'Jalgaon',

  // Dhule District
  'dhule': 'Dhule',
  'shirpur': 'Dhule',
  'sakri': 'Dhule',

  // Nandurbar District
  'nandurbar': 'Nandurbar',
  'shahada': 'Nandurbar',

  // Chhatrapati Sambhajinagar (Aurangabad)
  'aurangabad': 'Chhatrapati Sambhajinagar',
  'chhatrapati sambhajinagar': 'Chhatrapati Sambhajinagar',
  'paithan': 'Chhatrapati Sambhajinagar',
  'vaijapur': 'Chhatrapati Sambhajinagar',
  'gangapur': 'Chhatrapati Sambhajinagar',

  // Jalna District
  'jalna': 'Jalna',
  'partur': 'Jalna',
  'ambad': 'Jalna',

  // Beed District
  'beed': 'Beed',
  'ambejogai': 'Beed',
  'parli': 'Beed',
  'georai': 'Beed',

  // Parbhani District
  'parbhani': 'Parbhani',
  'gangakhed': 'Parbhani',
  'jintur': 'Parbhani',

  // Nanded District
  'nanded': 'Nanded',
  'degloor': 'Nanded',
  'kinwat': 'Nanded',

  // Latur District
  'latur': 'Latur',
  'udgir': 'Latur',
  'ahmedpur': 'Latur',
  'nilanga': 'Latur',

  // Dharashiv (Osmanabad)
  'osmanabad': 'Dharashiv',
  'dharashiv': 'Dharashiv',
  'tuljapur': 'Dharashiv',
  'omerga': 'Dharashiv',

  // Hingoli District
  'hingoli': 'Hingoli',
  'basmath': 'Hingoli',

  // Amravati District
  'amravati': 'Amravati',
  'badnera': 'Amravati',
  'achalpur': 'Amravati',
  'chandur railway': 'Amravati',
  'warud': 'Amravati',
  'morshi': 'Amravati',

  // Akola District
  'akola': 'Akola',
  'akot': 'Akola',
  'murtizapur': 'Akola',

  // Yavatmal District
  'yavatmal': 'Yavatmal',
  'pusad': 'Yavatmal',
  'wani': 'Yavatmal',
  'umarkhed': 'Yavatmal',
  'babhulgaon': 'Yavatmal',

  // Buldhana District
  'buldhana': 'Buldhana',
  'shegaon': 'Buldhana',
  'khamgaon': 'Buldhana',
  'chikhali': 'Buldhana',
  'malkapur': 'Buldhana',

  // Washim District
  'washim': 'Washim',
  'karanja': 'Washim',
  'risod': 'Washim',

  // Nagpur District
  'nagpur': 'Nagpur',
  'kamptee': 'Nagpur',
  'hingna': 'Nagpur',
  'katol': 'Nagpur',
  'umred': 'Nagpur',
  'ramtek': 'Nagpur',

  // Wardha District
  'wardha': 'Wardha',
  'sevagram': 'Wardha',
  'hinganghat': 'Wardha',
  'arvi': 'Wardha',

  // Chandrapur District
  'chandrapur': 'Chandrapur',
  'ballarpur': 'Chandrapur',
  'warora': 'Chandrapur',
  'bhadrawati': 'Chandrapur',

  // Bhandara & Gondia
  'bhandara': 'Bhandara',
  'gondia': 'Gondia',

  // Gadchiroli
  'gadchiroli': 'Gadchiroli',
};

// Comprehensive institute metadata and verified location overrides
const TOP_INSTITUTES = {
  '16006': { city: 'Pune', district: 'Pune', established: 1854, university: 'COEP Technological University' },
  '6006':  { city: 'Pune', district: 'Pune', established: 1854, university: 'COEP Technological University' },
  '3012':  { city: 'Mumbai', district: 'Mumbai', established: 1887, university: 'Mumbai University' },
  '3014':  { city: 'Mumbai', district: 'Mumbai', established: 1962, university: 'Mumbai University' },
  '6271':  { city: 'Pune', district: 'Pune', established: 1983, university: 'Savitribai Phule Pune University' },
  '6273':  { city: 'Pune', district: 'Pune', established: 1983, university: 'Savitribai Phule Pune University' },
  '6265':  { city: 'Solapur', district: 'Solapur', established: 1983, university: 'PAH Solapur University' },
  '6007':  { city: 'Sangli', district: 'Sangli', established: 1947, university: 'Shivaji University' },
  '6175':  { city: 'Pune', district: 'Pune', established: 1999, university: 'Savitribai Phule Pune University' },
  '1002':  { city: 'Amravati', district: 'Amravati', established: 1964, university: 'Sant Gadge Baba Amravati University' },
  '2020':  { city: 'Chhatrapati Sambhajinagar', district: 'Chhatrapati Sambhajinagar', established: 1960, university: 'Dr. BATU' },
  '1268':  { city: 'Shegaon', district: 'Buldhana', university: 'Sant Gadge Baba Amravati University' },
  '1347':  { city: 'Yavatmal', district: 'Yavatmal', university: 'Sant Gadge Baba Amravati University' },
  '2037':  { city: 'Chhatrapati Sambhajinagar', district: 'Chhatrapati Sambhajinagar', university: 'Dr. Babasaheb Ambedkar Marathwada University' },
  '2111':  { city: 'Ohar', district: 'Chhatrapati Sambhajinagar', university: 'Dr. Babasaheb Ambedkar Marathwada University' },
  '2516':  { city: 'Chhatrapati Sambhajinagar', district: 'Chhatrapati Sambhajinagar', university: 'Dr. Babasaheb Ambedkar Marathwada University' },
  '2634':  { city: 'Majalgaon', district: 'Beed', university: 'Dr. Babasaheb Ambedkar Marathwada University' },
  '2641':  { city: 'Chhatrapati Sambhajinagar', district: 'Chhatrapati Sambhajinagar', university: 'Dr. Babasaheb Ambedkar Marathwada University' },
  '2666':  { city: 'Chhatrapati Sambhajinagar', district: 'Chhatrapati Sambhajinagar', university: 'Dr. Babasaheb Ambedkar Marathwada University' },
  '2758':  { city: 'Paithan', district: 'Chhatrapati Sambhajinagar', university: 'Dr. Babasaheb Ambedkar Marathwada University' },
  '2770':  { city: 'Ashti', district: 'Beed', university: 'Dr. Babasaheb Ambedkar Marathwada University' },
  '2771':  { city: 'Kada', district: 'Beed', university: 'Dr. Babasaheb Ambedkar Marathwada University' },
  '2772':  { city: 'Hadapsar', district: 'Pune', university: 'Savitribai Phule Pune University' },
  '2777':  { city: 'Nagpur', district: 'Nagpur', university: 'Rashtrasant Tukadoji Maharaj Nagpur University' },
  '2779':  { city: 'Chhatrapati Sambhajinagar', district: 'Chhatrapati Sambhajinagar', university: 'Dr. Babasaheb Ambedkar Marathwada University' },
  '2805':  { city: 'Chhatrapati Sambhajinagar', district: 'Chhatrapati Sambhajinagar', university: 'Dr. Babasaheb Ambedkar Marathwada University' },
  '3025':  { city: 'Vile Parle', district: 'Mumbai', established: 1960, university: 'Mumbai University' },
  '3202':  { city: 'Deorukh', district: 'Ratnagiri', established: 1998, university: 'Mumbai University' },
  '3209':  { city: 'Sion', district: 'Mumbai', established: 2001, university: 'Mumbai University' },
  '3220':  { city: 'Karjat', district: 'Raigad', established: 2008, university: 'Mumbai University' },
  '3277':  { city: 'Bhayander', district: 'Thane', established: 2011, university: 'Mumbai University' },
  '3445':  { city: 'Kopargaon', district: 'Ahmednagar', university: 'Savitribai Phule Pune University' },
  '3470':  { city: 'Sawantwadi', district: 'Sindhudurg', university: 'Mumbai University' },
  '3546':  { city: 'Titwala', district: 'Thane', university: 'Mumbai University' },
  '3723':  { city: 'Bhandup', district: 'Mumbai', university: 'Mumbai University' },
  '3724':  { city: 'Kandivali', district: 'Mumbai', university: 'Mumbai University' },
  '3726':  { city: 'Wagholi', district: 'Pune', university: 'Savitribai Phule Pune University' },
  '4026':  { city: 'Nagpur', district: 'Nagpur', university: 'Rashtrasant Tukadoji Maharaj Nagpur University' },
  '4197':  { city: 'Wardha', district: 'Wardha', university: 'Rashtrasant Tukadoji Maharaj Nagpur University' },
  '4679':  { city: 'Sakoli', district: 'Bhandara', university: 'Rashtrasant Tukadoji Maharaj Nagpur University' },
  '4766':  { city: 'Kondha-Kosra', district: 'Bhandara', university: 'Rashtrasant Tukadoji Maharaj Nagpur University' },
  '5223':  { city: 'Chopda', district: 'Jalgaon', university: 'KBC North Maharashtra University' },
  '5239':  { city: 'Akkalkuwa', district: 'Nandurbar', university: 'KBC North Maharashtra University' },
  '5303':  { city: 'Shrigonda', district: 'Ahmednagar', university: 'Savitribai Phule Pune University' },
  '5322':  { city: 'Akkalkuwa', district: 'Nandurbar', university: 'KBC North Maharashtra University' },
  '5381':  { city: 'Dondaicha', district: 'Dhule', university: 'KBC North Maharashtra University' },
  '5395':  { city: 'Shrirampur', district: 'Ahmednagar', university: 'Savitribai Phule Pune University' },
  '5509':  { city: 'Sangamner', district: 'Ahmednagar', university: 'Savitribai Phule Pune University' },
  '5513':  { city: 'Nandurbar', district: 'Nandurbar', university: 'KBC North Maharashtra University' },
  '5597':  { city: 'Sangamner', district: 'Ahmednagar', university: 'Savitribai Phule Pune University' },
  '5682':  { city: 'Nashik', district: 'Nashik', university: 'Savitribai Phule Pune University' },
  '5683':  { city: 'Nashik', district: 'Nashik', university: 'Savitribai Phule Pune University' },
  '5686':  { city: 'Yeola', district: 'Nashik', university: 'Savitribai Phule Pune University' },
  '5688':  { city: 'Pune', district: 'Pune', university: 'Savitribai Phule Pune University' },
  '6004':  { city: 'Avasari Khurd', district: 'Pune', established: 2009, university: 'Savitribai Phule Pune University' },
  '6184':  { city: 'Pisoli', district: 'Pune', established: 2008, university: 'Savitribai Phule Pune University' },
  '6185':  { city: 'Lonavala', district: 'Pune', established: 2004, university: 'Savitribai Phule Pune University' },
  '6217':  { city: 'Vathar', district: 'Kolhapur', established: 2008, university: 'Shivaji University' },
  '6313':  { city: 'Walwa', district: 'Sangli', university: 'Shivaji University' },
  '6315':  { city: 'Panhala', district: 'Kolhapur', university: 'Shivaji University' },
  '6318':  { city: 'Bhor', district: 'Pune', university: 'Savitribai Phule Pune University' },
  '6319':  { city: 'Indapur', district: 'Pune', university: 'Savitribai Phule Pune University' },
  '6320':  { city: 'Pisoli', district: 'Pune', university: 'Savitribai Phule Pune University' },
  '6322':  { city: 'Junnar', district: 'Pune', university: 'Savitribai Phule Pune University' },
  '6326':  { city: 'Pandharpur', district: 'Solapur', university: 'PAH Solapur University' },
  '6444':  { city: 'Malshiras', district: 'Solapur', university: 'PAH Solapur University' },
  '6609':  { city: 'Junnar', district: 'Pune', university: 'Savitribai Phule Pune University' },
  '6625':  { city: 'Bhor', district: 'Pune', university: 'Savitribai Phule Pune University' },
  '6632':  { city: 'Naigaon', district: 'Pune', university: 'Savitribai Phule Pune University' },
  '6635':  { city: 'Junnar', district: 'Pune', university: 'Savitribai Phule Pune University' },
  '6782':  { city: 'Akluj', district: 'Solapur', university: 'PAH Solapur University' },
  '6795':  { city: 'Baramati', district: 'Pune', university: 'Savitribai Phule Pune University' },
  '6811':  { city: 'Atigre', district: 'Kolhapur', university: 'Shivaji University' },
  '16121': { city: 'Gargoti', district: 'Kolhapur', university: 'Shivaji University' },
  '16126': { city: 'Yelur', district: 'Sangli', university: 'Shivaji University' },
  '16351': { city: 'Indapur', district: 'Pune', university: 'Savitribai Phule Pune University' },
  '16354': { city: 'Pimpri-Chinchwad', district: 'Pune', university: 'Savitribai Phule Pune University' },
  '16355': { city: 'Chinchwad', district: 'Pune', university: 'Savitribai Phule Pune University' },
  '16357': { city: 'Pune', district: 'Pune', university: 'Savitribai Phule Pune University' },
  '16371': { city: 'Pune', district: 'Pune', university: 'Savitribai Phule Pune University' },
  '16372': { city: 'Satara', district: 'Satara', university: 'Shivaji University' },
  '16373': { city: 'Kundal', district: 'Sangli', university: 'Shivaji University' },
};

/**
 * Extracts and normalizes City, District, and Division from college name and code.
 */
function resolveLocation(collegeName, collegeCode = '') {
  const normCode = String(collegeCode).replace(/^0+/, '');
  if (TOP_INSTITUTES[normCode]) {
    const top = TOP_INSTITUTES[normCode];
    const division = DISTRICT_TO_DIVISION[top.district.toLowerCase()] || 'Pune Division';
    return {
      city: top.city,
      district: top.district,
      division,
      established: top.established,
      university: top.university,
    };
  }

  if (!collegeName) {
    return { city: '', district: '', division: '', established: 0, university: '' };
  }

  const nameLower = collegeName.toLowerCase();

  // 1. Extract raw city segment from college name (typically after last comma)
  const parts = collegeName.split(',').map((p) => p.trim());
  let rawCity = '';
  if (parts.length > 1) {
    let raw = parts[parts.length - 1].replace(/\.$/, '').trim();
    if (/^\d{5,6}$/.test(raw) && parts.length > 2) {
      raw = parts[parts.length - 2].replace(/\.$/, '').trim();
    }
    rawCity = raw.replace(/^(Dist\.|District|Tal\.|Taluka|Post|At|Near)\s*/i, '').trim();
  }

  // 2. Resolve District
  let district = '';
  let matchedCity = rawCity;

  // Check if rawCity is a known town
  const rawCityKey = rawCity.toLowerCase();
  if (TOWN_TO_DISTRICT[rawCityKey]) {
    district = TOWN_TO_DISTRICT[rawCityKey];
  }

  // If not found yet, check all known towns in the college name string with whole-word boundary
  if (!district) {
    for (const [town, dist] of Object.entries(TOWN_TO_DISTRICT)) {
      const townRegex = new RegExp(`\\b${town}\\b`, 'i');
      if (townRegex.test(nameLower)) {
        district = dist;
        if (!matchedCity || matchedCity.toLowerCase() === dist.toLowerCase()) {
          matchedCity = town.charAt(0).toUpperCase() + town.slice(1);
        }
        break;
      }
    }
  }

  // If still not found, check direct district names with whole-word boundary
  if (!district) {
    for (const [distKey, div] of Object.entries(DISTRICT_TO_DIVISION)) {
      const distRegex = new RegExp(`\\b${distKey}\\b`, 'i');
      if (distRegex.test(nameLower) || distRegex.test(rawCityKey)) {
        district = distKey.charAt(0).toUpperCase() + distKey.slice(1);
        break;
      }
    }
  }

  // Fallbacks
  if (!district && matchedCity) district = matchedCity;
  if (!matchedCity && district) matchedCity = district;

  // Clean matchedCity capitalization
  if (matchedCity) {
    matchedCity = matchedCity.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');
  }

  const division = district ? (DISTRICT_TO_DIVISION[district.toLowerCase()] || '') : '';

  return {
    city: matchedCity || '',
    district: district || '',
    division,
    established: 0,
    university: '',
  };
}

/**
 * Format city and district for display so it never prints "Kolhapur, Kolhapur"
 */
function formatLocationDisplay(city, district) {
  const c = (city || '').trim();
  const d = (district || '').trim();
  if (!c && !d) return 'Maharashtra';
  if (c.toLowerCase() === 'maharashtra' && d && d.toLowerCase() !== 'maharashtra') return d;
  if (d.toLowerCase() === 'maharashtra' && c && c.toLowerCase() !== 'maharashtra') return c;
  if (!c) return d;
  if (!d) return c;
  if (c.toLowerCase() === d.toLowerCase()) {
    return d;
  }
  return `${c}, ${d}`;
}

module.exports = {
  DIVISIONS,
  DISTRICT_TO_DIVISION,
  TOWN_TO_DISTRICT,
  resolveLocation,
  formatLocationDisplay,
};
