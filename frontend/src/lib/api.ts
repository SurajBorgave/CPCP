// Centralized API service. UI components must call these functions, never fetch directly.
// When VITE_API_BASE_URL is unset, the Vite dev proxy routes /api/* → http://localhost:3000
// If the backend is unreachable, it falls back to MOCK data automatically.
// Endpoint paths match the unified Express backend in /backend/server.js.
import { COLLEGES, CUTOFFS, type Category, type College, type CutoffRecord, type Exam, type SeatType } from "./mock-data";

export const API_BASE_URL: string | undefined = import.meta.env['VITE_API_BASE_URL'] || undefined;
// USING_MOCK is true only when env var is explicitly set to a non-empty value that fails
// We detect live backend failure at runtime instead (see request())
export let USING_MOCK = false;

async function request<T>(path: string, params?: Record<string, unknown>): Promise<T> {
  const origin = typeof window !== "undefined" ? window.location.origin : (API_BASE_URL || "http://localhost:3000");
  const base = API_BASE_URL || origin;
  const url = new URL(path, base);
  Object.entries(params ?? {}).forEach(([k, v]) => {
    if (v !== undefined && v !== "" && v !== null) url.searchParams.set(k, String(v));
  });
  const res = await fetch(url.toString(), { headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error(`Request failed (${res.status})`);
  return res.json() as Promise<T>;
}

// Attempt a live request; fall back to mock on any network/parse error
async function requestWithFallback<T>(liveFn: () => Promise<T>, mockFn: () => T | Promise<T>): Promise<T> {
  try {
    const result = await liveFn();
    USING_MOCK = false;
    return result;
  } catch (err) {
    console.warn("[API] Backend unreachable, falling back to mock data:", err);
    USING_MOCK = true;
    return mockFn();
  }
}

const delay = <T,>(v: T) => new Promise<T>((r) => setTimeout(() => r(v), 150));

export interface CollegeFilters {
  q?: string;
  exam?: Exam | "";
  course?: string;
  branch?: string;
  year?: number | "";
  category?: Category | "";
  seatType?: SeatType | "";
  district?: string;
  division?: string;
}
export interface CutoffFilters extends CollegeFilters { capRound?: number | ""; collegeId?: string; collegeIds?: string; limit?: number }

function matchCutoff(r: CutoffRecord, f: CutoffFilters) {
  const cids = f.collegeIds ? f.collegeIds.split(",") : null;
  return (!f.exam || r.exam === f.exam) &&
    (!f.year || r.year === Number(f.year)) &&
    (!f.category || r.category === f.category) &&
    (!f.seatType || r.seatType === f.seatType) &&
    (!f.capRound || r.capRound === Number(f.capRound)) &&
    (!f.collegeId || r.collegeId === f.collegeId) &&
    (!cids || cids.includes(r.collegeId)) &&
    (!f.q || r.collegeName.toLowerCase().includes(f.q.toLowerCase()));
}

export async function getColleges(f: CollegeFilters = {}): Promise<College[]> {
  return requestWithFallback(
    () => request<College[]>("/api/colleges", { ...f }),
    () => {
      const hasCutoffFilter = f.exam || f.course || f.branch || f.year || f.category || f.seatType;
      const ids = hasCutoffFilter ? new Set(CUTOFFS.filter((r) => matchCutoff(r, { ...f, q: "" })).map((r) => r.collegeId)) : null;
      const q = f.q?.toLowerCase() ?? "";
      return delay(
        COLLEGES.filter(
          (c) =>
            (!ids || ids.has(c.id)) &&
            (!f.district || c.district?.toLowerCase() === f.district.toLowerCase()) &&
            (!f.division || c.division?.toLowerCase() === f.division.toLowerCase()) &&
            (!q || c.name.toLowerCase().includes(q) || c.city.toLowerCase().includes(q) || c.district?.toLowerCase().includes(q) || c.id.includes(q))
        )
      );
    }
  );
}

export async function getCollege(id: string): Promise<College | null> {
  return requestWithFallback(
    () => request<College>(`/api/colleges/${encodeURIComponent(id)}`),
    () => delay(COLLEGES.find((c) => c.id === id) ?? null)
  );
}

export async function getCutoffs(f: CutoffFilters = {}): Promise<CutoffRecord[]> {
  return requestWithFallback(
    () => request<CutoffRecord[]>("/api/cutoffs", { ...f }),
    () => delay(CUTOFFS.filter((r) => matchCutoff(r, f)))
  );
}

export interface RecommendationInput { exam: Exam; percentile: number; category: Category; branches: string[]; seatType?: SeatType | "" }
export type Tier = "Dream" | "Moderate" | "Safe";
export interface Recommendation { tier: Tier; record: CutoffRecord }

export function classify(percentile: number, cutoff: number): Tier | null {
  const diff = cutoff - percentile;
  if (diff > 0 && diff <= 3) return "Dream";
  if (diff <= 0 && diff > -2.5) return "Moderate";
  if (diff <= -2.5 && diff > -8) return "Safe";
  return null;
}

export async function getRecommendations(input: RecommendationInput): Promise<Recommendation[]> {
  return requestWithFallback(
    () => request<Recommendation[]>("/api/recommendations", { ...input, branches: input.branches.join(",") }),
    () => {
      const latest = Math.max(...CUTOFFS.map((r) => r.year));
      const recs: Recommendation[] = [];
      for (const r of CUTOFFS) {
        if (r.exam !== input.exam || r.year !== latest || r.capRound !== 1 || r.category !== input.category || r.percentile == null) continue;
        if (input.branches.length && !input.branches.includes(r.branch)) continue;
        const tier = classify(input.percentile, r.percentile);
        if (tier) recs.push({ tier, record: r });
      }
      return delay(recs.sort((a, b) => (b.record.percentile ?? 0) - (a.record.percentile ?? 0)));
    }
  );
}
