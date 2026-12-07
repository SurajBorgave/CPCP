import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Award, CheckCircle2, Plus, Search, Sparkles, X } from "lucide-react";
import { useMemo, useState } from "react";
import { Card, Empty, ErrorState, Field, inputClass, Loading, MockBadge, PageHeader, Select } from "@/components/ui-kit";
import { getColleges, getCutoffs } from "@/lib/api";
import {
  CATEGORIES,
  cleanBranchName,
  EXAMS,
  matchesCollegeQuery,
  YEARS,
  type Category,
} from "@/lib/mock-data";

export const Route = createFileRoute("/compare")({
  head: () => ({
    meta: [
      { title: "Compare Colleges — Maha Engineering" },
      { name: "description", content: "Compare Maharashtra engineering colleges side by side on location, affiliation, courses and historical cutoffs." },
      { property: "og:title", content: "Compare Engineering Colleges" },
      { property: "og:description", content: "Side-by-side comparison of courses and cutoff information across years." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Compare,
});

function formatLocationDisplay(city?: string, district?: string) {
  if (!city && !district) return "Maharashtra";
  if (!city) return district ?? "";
  if (!district) return city;
  if (city.toLowerCase() === district.toLowerCase()) return district;
  return `${city}, ${district}`;
}

const POPULAR_PICKS = [
  { id: "6006", name: "COEP Tech Pune" },
  { id: "3012", name: "VJTI Mumbai" },
  { id: "6271", name: "PICT Pune" },
  { id: "6007", name: "Walchand Sangli" },
  { id: "6265", name: "WIT Solapur" },
  { id: "3014", name: "SPCE Mumbai" },
  { id: "1002", name: "GCOE Amravati" },
];

function Compare() {
  const [ids, setIds] = useState<string[]>([]);
  const [exam, setExam] = useState<string>("");
  const [category, setCategory] = useState<Category>("OPEN");
  const [year, setYear] = useState<number>(2026);
  const [capRound, setCapRound] = useState<number>(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  const colleges = useQuery({ queryKey: ["colleges", {}], queryFn: () => getColleges() });
  const cutoffs = useQuery({
    queryKey: ["compare", ids, exam, category, year, capRound],
    queryFn: () => getCutoffs({ exam: exam as never, category, year, capRound, collegeIds: ids.join(","), limit: 3000 }),
    enabled: ids.length > 0,
  });

  const handleExamChange = (newExam: string) => {
    setExam(newExam);
    if (newExam === "JEE Main") {
      setCategory("AI");
    } else if (category === "AI") {
      setCategory("OPEN");
    }
  };

  // Smart autocomplete search supporting full names, cities, districts, codes, and abbreviations (wit, pict, coep, etc.)
  const matchingColleges = useMemo(() => {
    if (!searchQuery.trim() || !colleges.data) return [];
    return colleges.data
      .filter((c) => !ids.some((id) => id.replace(/^0+/, "") === c.id.replace(/^0+/, "")))
      .filter((c) => matchesCollegeQuery(searchQuery, c))
      .slice(0, 10);
  }, [searchQuery, colleges.data, ids]);

  const selectedColleges = useMemo(() => {
    return ids
      .map((id) => colleges.data?.find((c) => c.id === id || c.id.replace(/^0+/, "") === id.replace(/^0+/, "")))
      .filter(Boolean);
  }, [ids, colleges.data]);

  const addCollege = (id: string) => {
    if (ids.length >= 4) return;
    const norm = id.replace(/^0+/, "");
    if (!ids.some((i) => i.replace(/^0+/, "") === norm)) {
      setIds((prev) => [...prev, id]);
    }
    setSearchQuery("");
    setIsSearchFocused(false);
  };

  const removeCollege = (id: string) => {
    const norm = id.replace(/^0+/, "");
    setIds((prev) => prev.filter((i) => i.replace(/^0+/, "") !== norm));
  };

  // Dynamically collect ALL unique branches offered by the compared colleges
  const allComparedBranches = useMemo(() => {
    const set = new Set<string>();
    selectedColleges.forEach((c) => {
      (c?.courses || []).forEach((course) => set.add(cleanBranchName(course)));
    });
    (cutoffs.data || []).forEach((r) => {
      if (r.branch) set.add(cleanBranchName(r.branch));
      else if (r.course) set.add(cleanBranchName(r.course));
    });
    return Array.from(set).filter(Boolean).sort();
  }, [selectedColleges, cutoffs.data]);

  // Exact match on normalized branch name
  const cell = (cid: string, branchName: string) => {
    const targetNorm = cleanBranchName(branchName).toLowerCase();
    const cNorm = cid.replace(/^0+/, "");
    const aliases = (cNorm === "6006" || cNorm === "16006") ? ["6006", "16006"] : [cNorm];
    const matches = cutoffs.data?.filter((r) => {
      const rCid = r.collegeId.replace(/^0+/, "");
      const isCollege = aliases.includes(rCid);
      const isBranch = cleanBranchName(r.branch || r.course).toLowerCase() === targetNorm;
      const examMatch = !exam || r.exam === exam;
      return isCollege && isBranch && examMatch;
    });
    if (!matches || !matches.length) return undefined;
    const valid = matches.map((m) => m.percentile).filter((p): p is number => p != null && p > 0);
    return valid.length ? Math.max(...valid) : undefined;
  };

  // Compute highest & lowest cutoff for each college in the selected round and category
  const collegeStats = useMemo(() => {
    const map: Record<string, { high?: number | undefined; highBranch?: string | undefined; low?: number | undefined; lowBranch?: string | undefined }> = {};
    selectedColleges.forEach((c) => {
      if (!c) return;
      const cNorm = c.id.replace(/^0+/, "");
      const aliases = (cNorm === "6006" || cNorm === "16006") ? ["6006", "16006"] : [cNorm];
      const matches = cutoffs.data?.filter((r) => {
        const rCid = r.collegeId.replace(/^0+/, "");
        const catMatch = !category || r.category === category || (category === "OPEN" && r.category === "AI" && r.exam === "JEE Main");
        const examMatch = !exam || r.exam === exam;
        return aliases.includes(rCid) && catMatch && examMatch && r.percentile != null && r.percentile > 0;
      }) || [];
      if (!matches.length) {
        map[c.id] = {};
        return;
      }
      matches.sort((a, b) => (b.percentile ?? 0) - (a.percentile ?? 0));
      const first = matches[0];
      const last = matches[matches.length - 1];
      if (first && last) {
        map[c.id] = {
          high: first.percentile,
          highBranch: cleanBranchName(first.branch),
          low: last.percentile,
          lowBranch: cleanBranchName(last.branch),
        };
      } else {
        map[c.id] = {};
      }
    });
    return map;
  }, [selectedColleges, cutoffs.data, category, exam]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const top = matchingColleges[0];
    if (e.key === "Enter" && top) {
      e.preventDefault();
      addCollege(top.id);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Compare Colleges"
        subtitle="Select up to 4 engineering colleges to compare side-by-side on all criteria: location, autonomy, minority quotas, programs, and cutoffs across years."
      >
        <MockBadge />
      </PageHeader>

      {/* College Selection & Parameter Card */}
      <Card className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {/* Instant Autocomplete Search */}
          <div className="relative sm:col-span-2">
            <Field label="Search & Add College (Name, Code, District, or Abbreviation e.g. WIT, PICT, COEP, VJTI)">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  className={`${inputClass} pl-9 pr-9`}
                  placeholder={ids.length >= 4 ? "Maximum (4) colleges selected" : "Type e.g. WIT, Sangli, COEP, Miraj, PICT, 6265..."}
                  disabled={ids.length >= 4}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => setIsSearchFocused(true)}
                  onKeyDown={handleKeyDown}
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            </Field>

            {/* Suggestions Dropdown — remains open while user has search text */}
            {searchQuery.trim().length > 0 && (
              <div className="absolute left-0 right-0 top-full z-50 mt-1 max-h-72 overflow-y-auto rounded-xl border bg-card p-1 shadow-2xl">
                {matchingColleges.length === 0 ? (
                  <div className="p-3 text-center text-sm text-muted-foreground">
                    No matching colleges found for "{searchQuery}". Try searching by district (e.g. Sangli, Solapur) or code.
                  </div>
                ) : (
                  matchingColleges.map((c) => (
                    <div
                      key={c.id}
                      onClick={() => addCollege(c.id)}
                      className="flex items-center justify-between gap-3 rounded-lg p-2.5 transition hover:bg-secondary/80 cursor-pointer"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-primary bg-primary/10 px-1.5 py-0.5 rounded">
                            {c.id}
                          </span>
                          <span className="font-semibold text-foreground text-sm truncate">{c.name}</span>
                          {c.isMinority && (
                            <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-purple-500/20 text-purple-700 dark:text-purple-300">
                              {c.minority || "Minority"}
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {c.location || formatLocationDisplay(c.city, c.district)}
                          {c.division && ` · ${c.division}`}
                          {c.type && ` · ${c.type}`}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          addCollege(c.id);
                        }}
                        className="inline-flex shrink-0 items-center gap-1 rounded-md bg-primary px-2.5 py-1 text-xs font-semibold text-primary-foreground shadow-sm hover:bg-primary/90"
                      >
                        <Plus className="h-3 w-3" /> Add
                      </button>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>

          {/* Entrance Exam Selector */}
          <Field label="Entrance Exam">
            <Select
              options={EXAMS}
              value={exam}
              onChange={(e) => handleExamChange(e.target.value)}
              placeholder="All Exams (CET & JEE)"
            />
          </Field>

          {/* Academic Year Selector */}
          <Field label="Academic Year">
            <Select
              options={YEARS.map((y) => ({ value: y, label: `${y}-${String((y + 1) % 100).padStart(2, "0")}` }))}
              value={year}
              onChange={(e) => setYear(Number(e.target.value) || 2026)}
              placeholder="Select Year"
            />
          </Field>

          {/* CAP Round Selector */}
          <Field label="CAP Allotment Round">
            <Select
              options={[
                { value: 1, label: "CAP Round 1" },
                { value: 2, label: "CAP Round 2" },
                { value: 3, label: "CAP Round 3" },
                { value: 4, label: "CAP Round 4" },
              ]}
              value={capRound}
              onChange={(e) => setCapRound(Number(e.target.value) || 1)}
              placeholder="CAP Round"
            />
          </Field>
        </div>

        {/* Category & Quick Add Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-muted-foreground">Quick Add Top Institutes:</span>
            <div className="flex flex-wrap gap-1.5">
              {POPULAR_PICKS.map((p) => {
                const isAdded = ids.some((i) => i.replace(/^0+/, "") === p.id.replace(/^0+/, ""));
                return (
                  <button
                    key={p.id}
                    type="button"
                    disabled={isAdded || ids.length >= 4}
                    onClick={() => addCollege(p.id)}
                    className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium transition ${
                      isAdded
                        ? "bg-muted text-muted-foreground opacity-50 cursor-not-allowed"
                        : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
                    }`}
                  >
                    {!isAdded ? <Plus className="h-3 w-3" /> : <CheckCircle2 className="h-3 w-3 text-emerald-500" />}
                    {p.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-muted-foreground">Category:</span>
            <div className="flex flex-wrap gap-1">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`rounded-md px-2.5 py-0.5 text-xs font-semibold transition ${
                    category === cat
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
                  }`}
                >
                  {cat === "AI" ? "All India (AI)" : cat === "MI" ? "Minority (MI)" : cat}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Selected College Chips */}
        {selectedColleges.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t">
            <span className="text-xs font-medium text-muted-foreground mr-1">Comparing ({selectedColleges.length}/4):</span>
            {selectedColleges.map((c) =>
              c ? (
                <span
                  key={c.id}
                  className="inline-flex items-center gap-1.5 rounded-full bg-secondary/80 border px-3 py-1 text-xs font-medium text-secondary-foreground shadow-sm"
                >
                  <span className="font-mono font-bold text-primary">[{c.id}]</span>
                  <span className="max-w-[200px] truncate">{c.name}</span>
                  <button
                    type="button"
                    aria-label={`Remove ${c.name}`}
                    onClick={() => removeCollege(c.id)}
                    className="rounded-full hover:bg-muted p-0.5 text-muted-foreground hover:text-foreground"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </span>
              ) : null
            )}
            <button
              type="button"
              onClick={() => setIds([])}
              className="text-xs text-destructive hover:underline ml-2 font-medium"
            >
              Clear all
            </button>
          </div>
        )}
      </Card>

      {/* Comparison Table View */}
      {colleges.isLoading ? (
        <Loading label="Loading colleges…" />
      ) : colleges.error ? (
        <ErrorState message="Could not load colleges." />
      ) : !selectedColleges.length ? (
        <Empty
          title="No colleges selected for comparison"
          hint="Type a college abbreviation (WIT, PICT, COEP, VJTI), district, or click one of the quick-add buttons above."
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border bg-card shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-sm">
              <thead className="bg-secondary text-left text-secondary-foreground">
                <tr>
                  <th className="px-5 py-3.5 font-semibold w-1/4">Comparison Criteria</th>
                  {selectedColleges.map(
                    (c) =>
                      c && (
                        <th key={c.id} className="px-5 py-3.5 font-semibold min-w-[220px]">
                          <div className="flex items-center justify-between gap-1 mb-1">
                            <span className="font-mono text-xs font-bold text-primary bg-primary/10 px-1.5 py-0.5 rounded">
                              Code: {c.id}
                            </span>
                            <span className="text-xs text-muted-foreground font-normal">{c.type}</span>
                          </div>
                          <Link
                            to="/colleges/$id"
                            params={{ id: c.id }}
                            className="text-primary hover:underline font-bold text-sm leading-snug line-clamp-2 block"
                          >
                            {c.name}
                          </Link>
                        </th>
                      )
                  )}
                </tr>
              </thead>
              <tbody>
                {/* 1. Location row */}
                <tr className="border-t">
                  <td className="px-5 py-3 font-medium text-muted-foreground">Location (City, District)</td>
                  {selectedColleges.map(
                    (c) =>
                      c && (
                        <td key={c.id} className="px-5 py-3 font-semibold text-foreground">
                          {c.location || formatLocationDisplay(c.city, c.district)}
                        </td>
                      )
                  )}
                </tr>

                {/* 2. Administrative Division row */}
                <tr className="border-t">
                  <td className="px-5 py-3 font-medium text-muted-foreground">Administrative Division</td>
                  {selectedColleges.map(
                    (c) =>
                      c && (
                        <td key={c.id} className="px-5 py-3 text-muted-foreground">
                          {c.division || "Maharashtra"}
                        </td>
                      )
                  )}
                </tr>

                {/* 3. Institute Status & Autonomy */}
                <tr className="border-t">
                  <td className="px-5 py-3 font-medium text-muted-foreground">Institute Autonomy & Type</td>
                  {selectedColleges.map(
                    (c) =>
                      c && (
                        <td key={c.id} className="px-5 py-3 font-medium text-foreground">
                          <span className="rounded bg-accent-teal/15 px-2 py-0.5 text-xs font-semibold text-accent-teal">
                            {c.type}
                          </span>
                        </td>
                      )
                  )}
                </tr>

                {/* 4. Minority Quota Status */}
                <tr className="border-t">
                  <td className="px-5 py-3 font-medium text-muted-foreground">Minority Quota Status</td>
                  {selectedColleges.map(
                    (c) =>
                      c && (
                        <td key={c.id} className="px-5 py-3">
                          {c.isMinority ? (
                            <span className="inline-flex rounded-md bg-purple-500/20 px-2 py-0.5 text-xs font-bold text-purple-700 dark:text-purple-300">
                              {c.minority || "Minority Quota (51% reserved)"}
                            </span>
                          ) : (
                            <span className="text-xs text-muted-foreground">Non-Minority (State & General Quota)</span>
                          )}
                        </td>
                      )
                  )}
                </tr>

                {/* 5. University Affiliation */}
                <tr className="border-t">
                  <td className="px-5 py-3 font-medium text-muted-foreground">Affiliated University</td>
                  {selectedColleges.map(
                    (c) =>
                      c && (
                        <td key={c.id} className="px-5 py-3 text-muted-foreground text-xs font-medium">
                          {c.university || "Autonomous / State University"}
                        </td>
                      )
                  )}
                </tr>

                {/* 6. Established Year */}
                <tr className="border-t">
                  <td className="px-5 py-3 font-medium text-muted-foreground">Established Year & Heritage</td>
                  {selectedColleges.map(
                    (c) =>
                      c && (
                        <td key={c.id} className="px-5 py-3 text-muted-foreground">
                          {c.established && c.established > 0 ? (
                            <span>
                              Est. <strong>{c.established}</strong> ({new Date().getFullYear() - c.established} years old)
                            </span>
                          ) : (
                            "—"
                          )}
                        </td>
                      )
                  )}
                </tr>

                {/* 7. Total Courses Offered */}
                <tr className="border-t">
                  <td className="px-5 py-3 font-medium text-muted-foreground">Total Engineering Disciplines</td>
                  {selectedColleges.map(
                    (c) =>
                      c && (
                        <td key={c.id} className="px-5 py-3 font-semibold text-foreground">
                          {c.courses?.length || 0} programs
                        </td>
                      )
                  )}
                </tr>

                {/* 8. Highest & Lowest Cutoff Branch */}
                <tr className="border-t bg-secondary/30">
                  <td className="px-5 py-3 font-semibold text-foreground">
                    <span className="inline-flex items-center gap-1.5">
                      <Award className="h-4 w-4 text-primary" /> Highest Cutoff Program
                    </span>
                  </td>
                  {selectedColleges.map((c) => {
                    const st = c ? collegeStats[c.id] : undefined;
                    return (
                      <td key={c!.id} className="px-5 py-3">
                        {st?.high != null ? (
                          <div>
                            <span className="text-base font-bold text-primary">{st.high.toFixed(2)}%</span>
                            <span className="block text-xs text-muted-foreground line-clamp-1">{st.highBranch}</span>
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground italic">No cutoffs</span>
                        )}
                      </td>
                    );
                  })}
                </tr>

                {/* 9. Offered Disciplines Badge List */}
                <tr className="border-t">
                  <td className="px-5 py-3 font-medium text-muted-foreground">Offered Programs</td>
                  {selectedColleges.map(
                    (c) =>
                      c && (
                        <td key={c.id} className="px-5 py-3">
                          <div className="flex flex-wrap gap-1 max-h-28 overflow-y-auto pr-1">
                            {(c.courses || []).map((crs) => (
                              <span
                                key={crs}
                                className="rounded bg-secondary px-1.5 py-0.5 text-[11px] font-medium text-secondary-foreground"
                              >
                                {cleanBranchName(crs)}
                              </span>
                            ))}
                          </div>
                        </td>
                      )
                  )}
                </tr>

                {/* Section header for Cutoffs */}
                <tr className="border-t bg-muted/60">
                  <td colSpan={selectedColleges.length + 1} className="px-5 py-2.5 font-bold text-xs uppercase tracking-wider text-primary">
                    <span className="inline-flex items-center gap-1.5">
                      <Sparkles className="h-3.5 w-3.5" />
                      Cutoff Percentiles: {category === "AI" ? "All India (AI)" : category === "MI" ? "Minority (MI)" : category} Category · {year}-{String((year + 1) % 100).padStart(2, "0")} (CAP Round {capRound})
                    </span>
                  </td>
                </tr>

                {/* Cutoff Rows across ALL programs offered by compared colleges */}
                {allComparedBranches.map((b) => {
                  const vals = selectedColleges.map((c) => cell(c!.id, b));
                  const validVals = vals.filter((v): v is number => v != null && v > 0);
                  const best = validVals.length ? Math.max(...validVals) : -1;

                  return (
                    <tr key={b} className="border-t hover:bg-muted/30">
                      <td className="px-5 py-3 font-medium text-foreground">{b}</td>
                      {selectedColleges.map((c, i) => {
                        const val = vals[i];
                        const isBest = val != null && val === best && best > 0 && selectedColleges.length > 1;
                        return (
                          <td key={c!.id} className={`px-5 py-3 tabular-nums ${isBest ? "font-bold text-primary bg-primary/5" : ""}`}>
                            {val != null ? (
                              <div className="flex items-center gap-1.5">
                                <span className="text-base font-bold text-foreground">{val.toFixed(2)}%</span>
                                {isBest && (
                                  <span className="rounded bg-accent-teal/20 px-1.5 py-0.2 text-[10px] font-bold text-accent-teal">
                                    ★ Top
                                  </span>
                                )}
                              </div>
                            ) : (
                              <span className="text-xs italic text-muted-foreground">Not offered / No cutoff</span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
export default Compare;
