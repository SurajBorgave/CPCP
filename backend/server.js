require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const cutoffRoutes = require('./routes/cutoffRoutes');
const collegeRoutes = require('./routes/collegeRoutes');
const recommendationRoutes = require('./routes/recommendationRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

// ── Middleware ──────────────────────────────────────────────
app.use(cors());                   // Allow all origins (update for production)
app.use(express.json());

// ── DB Connections ──────────────────────────────────────────
const MONGO_URI_CET = process.env.MONGO_URI_CET || 'mongodb://localhost:27017/MahaEngineeringCET';
const MONGO_URI_JEE = process.env.MONGO_URI_JEE || 'mongodb://localhost:27017/MahaEngineering';

// CET connection (default mongoose connection)
mongoose.connect(MONGO_URI_CET)
  .then(() => console.log('[DB] Connected to CET DB:', MONGO_URI_CET))
  .catch((err) => console.error('[DB] CET connection error:', err));

// JEE connection (named connection so it doesn't clash with the default)
const jeeConn = mongoose.createConnection(MONGO_URI_JEE);
jeeConn.on('connected', () => console.log('[DB] Connected to JEE DB:', MONGO_URI_JEE));
jeeConn.on('error', (err) => console.error('[DB] JEE connection error:', err));

// Expose jeeConn to routes/controllers via app.locals
app.locals.jeeConn = jeeConn;

// ── Routes ──────────────────────────────────────────────────
// All frontend-facing API paths are prefixed with /api
app.use('/api/colleges', collegeRoutes);
app.use('/api/cutoffs', cutoffRoutes);
app.use('/api/recommendations', recommendationRoutes);

// Legacy direct /cutoffs routes (for backwards compat with the original backends)
app.use('/cutoffs', cutoffRoutes);

// ── Health check ────────────────────────────────────────────
app.get('/api/health', (req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));

// ── 404 handler ─────────────────────────────────────────────
app.use((req, res) => res.status(404).json({ message: `Route not found: ${req.method} ${req.path}` }));

// ── Global error handler ────────────────────────────────────
app.use((err, req, res, _next) => {
  console.error('[Error]', err);
  res.status(500).json({ message: err.message || 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`\n🚀  Maha Engineering API running on http://localhost:${PORT}`);
  console.log(`    /api/colleges       — College listing & detail`);
  console.log(`    /api/cutoffs        — Unified CET + JEE cutoffs`);
  console.log(`    /api/recommendations — Percentile-based recommendations`);
  console.log(`    /api/health         — Health check\n`);
});
