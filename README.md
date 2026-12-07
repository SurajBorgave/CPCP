# Maha Engineering Admissions Portal — Integrated Project

Full-stack Maharashtra engineering admissions platform with CET + JEE cutoff data, college search, and admission recommendations.

---

## Architecture

```
Integrated/
├── backend/                          # Unified Express API
│   ├── server.js                     # Entry point — Express + CORS + dual-DB
│   ├── seed.js                       # MongoDB data importer (CET & JEE)
│   ├── .env                          # Environment variables
│   ├── model/
│   │   ├── cetSchema.js              # Mongoose schema for MHT-CET cutoffs
│   │   ├── jeeSchema.js              # Mongoose schema for JEE(Main) cutoffs
│   │   └── mapping.js                # ★ Translation layer (year/round/category/exam mapping)
│   ├── controllers/
│   │   ├── collegeController.js      # GET /api/colleges — derived from cutoff data
│   │   ├── cutoffController.js       # GET /api/cutoffs — unified CET + JEE query
│   │   └── recommendationController.js # GET /api/recommendations — Dream/Moderate/Safe
│   └── routes/
│       ├── collegeRoutes.js
│       ├── cutoffRoutes.js
│       └── recommendationRoutes.js
│
└── frontend/                         # React SPA (TanStack Start + Vite)
    ├── vite.config.ts                # Dev proxy: /api/* → localhost:3000
    ├── .env                          # VITE_API_BASE_URL (empty = use proxy)
    └── src/
        ├── lib/api.ts                # ★ Centralized API service with mock fallback
        ├── lib/mock-data.ts          # Fallback data when backend is down
        ├── routes/                   # Page components
        └── components/               # UI components (shadcn/ui)
```

---

## Quick Start

### Prerequisites
- **Node.js** ≥ 18
- **MongoDB** running on `localhost:27017`
- **bun** or **npm** for the frontend

### 1. Seed the Database

Make sure MongoDB is running, then import the cutoff data:

```bash
cd backend
npm install

# Import CET data (from extracted json/ folder)
CET_DATA_DIR="path/to/College-main/json" node seed.js cet

# Import JEE data (from extracted cutoff_Data/ folder)
JEE_DATA_DIR="path/to/Maha_Engineering-main/cutoff_Data" node seed.js jee
```

> If you've already seeded data using the original backends, skip this step — the collections (`CET_cutoffs`, `JEE_cutoffs`) are compatible.

### 2. Start the Backend

```bash
cd backend
npm install
npm run dev          # nodemon — auto-restarts on changes
# or: npm start      # production
```

Server starts at **http://localhost:3000**. Test it:
```
http://localhost:3000/api/health
http://localhost:3000/api/cutoffs?year=2026&capRound=1&category=OPEN
http://localhost:3000/api/colleges
```

### 3. Start the Frontend

```bash
cd frontend
npm install          # or: bun install
npm run dev          # Vite dev server at http://localhost:5173
```

The Vite proxy automatically forwards `/api/*` requests to `localhost:3000`.

---

## API Endpoints

| Method | Path | Description | Example Query |
|--------|------|-------------|---------------|
| GET | `/api/health` | Health check | — |
| GET | `/api/colleges` | List all colleges (derived from cutoffs) | `?q=Pune&exam=MHT-CET` |
| GET | `/api/colleges/:id` | Single college by code | `/api/colleges/6006` |
| GET | `/api/cutoffs` | Unified cutoff search (CET + JEE) | `?year=2026&capRound=1&category=OPEN&branch=Computer` |
| GET | `/api/recommendations` | Dream/Moderate/Safe recommender | `?exam=MHT-CET&percentile=95.5&category=OPEN&branches=Computer%20Engineering` |

### Cutoff Query Parameters
| Param | Frontend Format | Backend Translates To |
|-------|----------------|----------------------|
| `year` | `2026` (integer) | `"2026-27"` (academic year) |
| `capRound` | `1` (integer) | `"I"` (Roman numeral) |
| `category` | `"OPEN"` | `["GOPENS","GOPENH","GOPENO",...]` |
| `exam` | `"JEE Main"` | `"JEE(Main)"` |
| `seatType` | `"State Level"` | Matched against `seat_level` field |

### Legacy Endpoints (Backwards Compatible)
The original backends' routes still work:
```
/cutoffs, /cutoffs/filters, /cutoffs/college/:code,
/cutoffs/year/:year, /cutoffs/round/:round, etc.
```

---

## How the Integration Works

### The Mapping Layer (`model/mapping.js`)
This is the key file that bridges the gap between the frontend's clean API and the raw database formats:

- **Years**: `2026` ↔ `"2026-27"`
- **Rounds**: `1` ↔ `"I"`, `2` ↔ `"II"`, etc.
- **Categories**: `"OPEN"` ↔ `["GOPENS","GOPENH","GOPENO","LOPENS",...]`
- **Exams**: `"JEE Main"` ↔ `"JEE(Main)"`
- **College codes**: Leading zeros stripped (`"01002"` → `"1002"`)

### Dual Database Architecture
- **CET DB** (`MahaEngineeringCET`, collection `CET_cutoffs`): Maharashtra state exam cutoffs
- **JEE DB** (`MahaEngineering`, collection `JEE_cutoffs`): All India exam cutoffs
- Both are queried in parallel; results are merged and serialized to the same `CutoffRecord` shape.

### Graceful Degradation
If the backend is unreachable, the frontend automatically falls back to built-in mock data. The "Sample data" badge appears on the UI when this happens.

---

## Environment Variables

### Backend (`backend/.env`)
```bash
PORT=3000
MONGO_URI_CET=mongodb://localhost:27017/MahaEngineeringCET
MONGO_URI_JEE=mongodb://localhost:27017/MahaEngineering
```

### Frontend (`frontend/.env`)
```bash
# Leave empty to use Vite dev proxy (recommended for development)
VITE_API_BASE_URL=
# For production, set the full backend URL:
# VITE_API_BASE_URL=https://api.yoursite.com
```
