/**
 * seed.js — Import raw JSON cutoff data into MongoDB.
 *
 * Usage:
 *   node seed.js cet        ← seeds CET data from json/ folder
 *   node seed.js jee        ← seeds JEE data from cutoff_Data/ folder
 *   node seed.js both       ← seeds both
 *
 * Set MONGO_URI_CET / MONGO_URI_JEE env vars or use defaults.
 * JSON files are expected in the same directory structure as the original zips.
 */

require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');

const CetCutoff = require('./model/cetSchema');
const { jeeCutoffSchema } = require('./model/jeeSchema');

const MONGO_URI_CET = process.env.MONGO_URI_CET || 'mongodb://localhost:27017/MahaEngineeringCET';
const MONGO_URI_JEE = process.env.MONGO_URI_JEE || 'mongodb://localhost:27017/MahaEngineering';

// ── Configurable data directories ────────────────────────────────────────────
// Point these to wherever the original JSON files live.
const CET_DATA_DIR = process.env.CET_DATA_DIR || path.resolve(__dirname, '..', '..', 'extracted', 'College-main-API', 'College-main', 'json');
const JEE_DATA_DIR = process.env.JEE_DATA_DIR || path.resolve(__dirname, '..', '..', 'extracted', 'Maha-Engineering-API', 'Maha_Engineering-main', 'cutoff_Data');

async function seedCet() {
  console.log('\n📂 CET data directory:', CET_DATA_DIR);
  if (!fs.existsSync(CET_DATA_DIR)) {
    console.error('❌ CET data directory not found. Set CET_DATA_DIR env var.');
    return;
  }

  await mongoose.connect(MONGO_URI_CET);
  console.log('✅ Connected to CET DB:', MONGO_URI_CET);

  const files = fs.readdirSync(CET_DATA_DIR).filter(f => f.endsWith('.json'));
  console.log(`   Found ${files.length} JSON files.`);

  // Clear existing data
  const deleted = await CetCutoff.deleteMany({});
  console.log(`   Cleared ${deleted.deletedCount} existing documents.`);

  for (const file of files) {
    const filePath = path.join(CET_DATA_DIR, file);
    const raw = fs.readFileSync(filePath, 'utf-8');
    const data = JSON.parse(raw);

    // The JSON may be a single document or an array
    const docs = Array.isArray(data) ? data : [data];
    for (const doc of docs) {
      const records = doc.records || [];
      const CHUNK_SIZE = 10000;
      if (records.length > CHUNK_SIZE) {
        for (let i = 0; i < records.length; i += CHUNK_SIZE) {
          const chunk = records.slice(i, i + CHUNK_SIZE);
          await CetCutoff.create({
            source_file: doc.source_file,
            document_type: doc.document_type,
            academic_year: doc.academic_year,
            round: doc.round,
            total_records: chunk.length,
            records: chunk,
          });
        }
      } else {
        await CetCutoff.create(doc);
      }
    }
    console.log(`   ✓ Imported ${file} (${docs.reduce((s, d) => s + (d.records?.length || 0), 0)} records)`);
  }

  await mongoose.disconnect();
  console.log('✅ CET seed complete.\n');
}

async function seedJee() {
  console.log('\n📂 JEE data directory:', JEE_DATA_DIR);
  if (!fs.existsSync(JEE_DATA_DIR)) {
    console.error('❌ JEE data directory not found. Set JEE_DATA_DIR env var.');
    return;
  }

  const conn = mongoose.createConnection(MONGO_URI_JEE);
  await conn.asPromise();
  console.log('✅ Connected to JEE DB:', MONGO_URI_JEE);

  const JeeCutoff = conn.model('JeeCutoff', jeeCutoffSchema, 'JEE_cutoffs');

  // Only import valid parsed JEE files (e.g. 2023ENGG_CAP1_AI_CutOff_parsed.json)
  const files = fs.readdirSync(JEE_DATA_DIR).filter(f => f.endsWith('.json') && f.includes('parsed'));
  console.log(`   Found ${files.length} parsed JEE JSON files.`);

  const deleted = await JeeCutoff.deleteMany({});
  console.log(`   Cleared ${deleted.deletedCount} existing documents.`);

  for (const file of files) {
    const filePath = path.join(JEE_DATA_DIR, file);
    const raw = fs.readFileSync(filePath, 'utf-8');
    const data = JSON.parse(raw);

    const docs = Array.isArray(data) ? data : [data];
    for (const doc of docs) {
      if (doc.records && Array.isArray(doc.records)) {
        for (const r of doc.records) {
          // Fix missing college_code in 2024, 2025, 2026 JEE files
          if (!r.college_code) {
            r.college_code = r.choice_code
              ? r.choice_code.slice(0, 5)
              : (r.college_name ? r.college_name.split(' - ')[0].trim() : '');
          }
          // Clean up "01101 - " prefix from college_name if present
          if (r.college_name) {
            r.college_name = r.college_name.replace(/^\d+\s*-\s*/, '').trim();
          }
        }
      }
      await JeeCutoff.create(doc);
    }
    console.log(`   ✓ Imported ${file} (${docs.reduce((s, d) => s + (d.records?.length || 0), 0)} records)`);
  }

  await conn.close();
  console.log('✅ JEE seed complete.\n');
}

async function main() {
  const target = (process.argv[2] || 'both').toLowerCase();

  if (target === 'cet' || target === 'both') await seedCet();
  if (target === 'jee' || target === 'both') await seedJee();
  if (!['cet', 'jee', 'both'].includes(target)) {
    console.log('Usage: node seed.js [cet|jee|both]');
  }

  process.exit(0);
}

main().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
