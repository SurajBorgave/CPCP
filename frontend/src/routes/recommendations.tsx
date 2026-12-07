import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { Info, Sparkles } from "lucide-react";
import { useMemo, useState } from "react";
import { btnPrimary, Card, Empty, ErrorState, Field, inputClass, Loading, MockBadge, PageHeader, Select } from "@/components/ui-kit";
import { getRecommendations, type Tier } from "@/lib/api";
import * as api from "@/lib/api";
import { BRANCHES, CATEGORY_OPTIONS, EXAMS, SEAT_TYPES, type Category, type Exam } from "@/lib/mock-data";

export const Route = createFileRoute("/recommendations")({
  head: () => ({
    meta: [
      { title: "Admission Recommendations — Maha Engineering" },
      { name: "description", content: "Enter your exam score to see Dream, Moderate and Safe engineering college options." },
      { property: "og:title", content: "Engineering Admission Recommendations" },
      { property: "og:description", content: "Dream, Moderate and Safe college options based on your percentile." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Recommendations,
});

const TIERS: { tier: Tier; desc: string; cls: string }[] = [
  { tier: "Dream", desc: "Cutoff slightly above your score", cls: "bg-tier-dream" },
  { tier: "Moderate", desc: "Cutoff close to your score", cls: "bg-tier-moderate" },
  { tier: "Safe", desc: "Cutoff comfortably below your score", cls: "bg-tier-safe" },
];

const DISCIPLINE_DOMAINS = [
  { label: "All", filter: () => true },
  { label: "CS & IT", filter: (b: string) => /computer|information technology|software/i.test(b) },
  { label: "AI & Data", filter: (b: string) => /artificial intelligence|machine learning|data science|iot|cyber/i.test(b) },
  { label: "Electronics & Electrical", filter: (b: string) => /electronic|telecom|communication|electrical|vlsi/i.test(b) },
  { label: "Mechanical & Robotics", filter: (b: string) => /mechanical|mechatronics|robotics|automation|automobile/i.test(b) },
  { label: "Civil & Chemical", filter: (b: string) => /civil|chemical|infrastructure|environmental|structural/i.test(b) },
  { label: "Specialized", filter: (b: string) => /biotech|biomedical|metallurg|mining|textile|food|plastic|petro|pharm/i.test(b) },
];

function Recommendations() {
  const [exam, setExam] = useState<Exam>("MHT-CET");
  const [percentile, setPercentile] = useState("");
  const [category, setCategory] = useState<Category>("OPEN");
  const [seatType, setSeatType] = useState("");
  const [branches, setBranches] = useState<string[]>([
    "Computer Engineering",
    "Computer Science and Engineering",
    "Information Technology",
    "Artificial Intelligence and Data Science",
  ]);
  const [branchDomain, setBranchDomain] = useState("All");
  const [branchSearch, setBranchSearch] = useState("");
  const [err, setErr] = useState("");
  const m = useMutation({ mutationFn: getRecommendations });

  const handleExamChange = (newExam: Exam) => {
    setExam(newExam);
    if (newExam === "JEE Main") {
      setSeatType("All India");
      if (category === "OPEN") setCategory("AI");
    } else {
      if (seatType === "All India") setSeatType("");
      if (category === "AI") setCategory("OPEN");
    }
  };

  const filteredBranches = useMemo(() => {
    const domainDef = DISCIPLINE_DOMAINS.find((d) => d.label === branchDomain);
    const domainFilter = domainDef ? domainDef.filter : () => true;
    return BRANCHES.filter((b) => {
      if (!domainFilter(b)) return false;
      if (branchSearch.trim() && !b.toLowerCase().includes(branchSearch.toLowerCase().trim())) return false;
      return true;
    });
  }, [branchDomain, branchSearch]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const p = Number(percentile);
    if (!percentile || isNaN(p) || p < 0 || p > 100) return setErr("Enter a percentile between 0 and 100.");
    setErr("");
    m.mutate({ exam, percentile: p, category, branches, seatType: seatType as never });
  };

  return (
    <div className="space-y-8">
      <PageHeader title="Admission Recommendations" subtitle="Tell us about your score and preferences."><MockBadge /></PageHeader>
      {api.USING_MOCK && (
        <div className="flex gap-3 rounded-2xl border border-warning/40 bg-warning/10 p-4 text-sm text-warning-foreground">
          <Info className="h-5 w-5 shrink-0" /><span>These are <strong>mock recommendations</strong> computed from sample data. They are not official predictions.</span>
        </div>
      )}
      <div className="grid gap-8 lg:grid-cols-[410px_1fr]">
        <Card className="h-fit">
          <form onSubmit={submit} className="space-y-4">
            <Field label="Entrance Exam">
              <Select placeholder="Select exam" options={EXAMS} value={exam} onChange={(e) => handleExamChange(e.target.value as Exam)} />
            </Field>

            <Field label="Percentile Score">
              <input className={inputClass} inputMode="decimal" placeholder="e.g. 96.45" value={percentile} onChange={(e) => setPercentile(e.target.value)} />
              <div className="flex items-center gap-1.5 mt-1.5">
                <span className="text-xs text-muted-foreground">Quick test:</span>
                {[99.0, 96.5, 92.0, 85.0].map((quick) => (
                  <button
                    key={quick}
                    type="button"
                    onClick={() => setPercentile(String(quick))}
                    className="text-xs rounded-md bg-secondary px-2 py-0.5 text-secondary-foreground hover:bg-secondary/80 font-mono"
                  >
                    {quick}%
                  </button>
                ))}
              </div>
            </Field>
            {err && <p className="text-sm text-destructive">{err}</p>}

            <Field label="Category (Caste / Quota)">
              <Select
                placeholder="OPEN (General)"
                options={
                  exam === "JEE Main"
                    ? [
                        { value: "AI", label: "All India (JEE Main Merit)" },
                        { value: "OPEN", label: "Open (General)" },
                      ]
                    : CATEGORY_OPTIONS.filter((c) => c.value !== "OPEN")
                }
                value={category === "OPEN" ? "" : category}
                onChange={(e) => setCategory((e.target.value || "OPEN") as Category)}
              />
            </Field>

            <Field label="Seat Quota Level">
              <Select
                placeholder="All Quota Levels (Recommended for broadest recommendations)"
                options={
                  exam === "JEE Main"
                    ? ["All India"]
                    : ["State Level", "Home University", "Other Than Home University", "All India"]
                }
                value={seatType}
                onChange={(e) => setSeatType(e.target.value)}
              />
              <span className="text-[11px] text-muted-foreground mt-0.5">
                {exam === "JEE Main"
                  ? "All India seats are allotted based on JEE Main All India rank across all colleges."
                  : "State Level seats are open to all students across Maharashtra without district barriers."}
              </span>
            </Field>

            <fieldset className="space-y-2 pt-1 border-t">
              <div className="flex items-center justify-between">
                <legend className="text-sm font-semibold">
                  Preferred Disciplines ({branches.length} selected)
                </legend>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setBranches(branches.length === BRANCHES.length ? [] : [...BRANCHES])}
                    className="text-xs text-primary hover:underline font-semibold"
                  >
                    {branches.length === BRANCHES.length ? "Clear all" : `Select all (${BRANCHES.length})`}
                  </button>
                </div>
              </div>

              {/* Domain filter tabs */}
              <div className="flex flex-wrap gap-1 pb-1">
                {DISCIPLINE_DOMAINS.map((dom) => (
                  <button
                    key={dom.label}
                    type="button"
                    onClick={() => setBranchDomain(dom.label)}
                    className={`rounded-full px-2 py-0.5 text-[11px] font-medium transition ${
                      branchDomain === dom.label
                        ? "bg-primary text-primary-foreground font-semibold"
                        : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
                    }`}
                  >
                    {dom.label}
                  </button>
                ))}
              </div>

              {/* Branch search */}
              <input
                className={`${inputClass} text-xs py-1 px-2.5 h-8`}
                placeholder="Search disciplines (e.g. Data, Biotech, Civil, Robotics...)"
                value={branchSearch}
                onChange={(e) => setBranchSearch(e.target.value)}
              />

              {/* Branch pills list */}
              <div className="flex flex-wrap gap-1.5 max-h-52 overflow-y-auto pr-1 border rounded-xl p-2 bg-muted/20">
                {filteredBranches.map((b) => {
                  const on = branches.includes(b);
                  return (
                    <button
                      type="button"
                      key={b}
                      onClick={() => setBranches(on ? branches.filter((x) => x !== b) : [...branches, b])}
                      className={`rounded-full border px-2.5 py-1 text-xs font-medium transition ${
                        on
                          ? "border-primary bg-primary text-primary-foreground shadow-sm"
                          : "bg-background text-foreground hover:bg-secondary"
                      }`}
                    >
                      {b}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <button className={`${btnPrimary} w-full`} disabled={m.isPending}><Sparkles className="h-4 w-4" />Get recommendations</button>
          </form>
        </Card>
        <div>
          {m.isPending ? <Loading label="Finding matches…" /> : m.error ? <ErrorState message={(m.error as Error).message} /> : !m.data ? (
            <Empty title="Your recommendations will appear here" hint="Fill the form and submit." />
          ) : !m.data.length ? (
            <Empty title="Not enough data to recommend" hint="No cutoffs in the available data fall near your score for these preferences." />
          ) : (
            <div className="space-y-8">
              {TIERS.map(({ tier, desc, cls }) => {
                const items = m.data.filter((r) => r.tier === tier);
                if (!items.length) return null;
                return (
                  <section key={tier}>
                    <div className="mb-3 flex items-center gap-3"><span className={`h-3 w-3 rounded-full ${cls}`} /><h2 className="text-xl font-bold">{tier}</h2><span className="text-sm text-muted-foreground">{desc} · {items.length}</span></div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      {items.map(({ record: r }) => (
                        <Link
                          key={r.id}
                          to="/colleges/$id"
                          params={{ id: r.collegeId }}
                          className="rounded-xl border bg-card p-4 shadow-card transition hover:border-ring hover:-translate-y-0.5 flex flex-col justify-between"
                        >
                          <div>
                            <div className="flex items-center justify-between gap-1 mb-1.5">
                              <span className="font-mono text-xs font-medium text-muted-foreground">Code: {r.collegeId}</span>
                              <span className="text-xs font-semibold px-2 py-0.5 rounded bg-secondary text-secondary-foreground">
                                {r.category === "AI" ? "All India (AI)" : r.category === "MI" ? (r.seatType && r.seatType.includes("Minority") ? r.seatType : "Minority (MI)") : r.category}
                              </span>
                            </div>
                            <p className="font-semibold leading-snug text-foreground">{r.collegeName}</p>
                            <p className="text-sm text-muted-foreground mt-1">{r.branch}</p>
                          </div>
                          <div className="mt-3 pt-2.5 border-t flex items-center justify-between text-xs">
                            <span className="text-muted-foreground">{r.exam} · {r.year} R{r.capRound}</span>
                            <div className="text-right">
                              <span className="font-medium text-foreground">
                                Cutoff <strong className="tabular-nums text-sm text-primary">{r.percentile?.toFixed(2)}%</strong>
                              </span>
                              {r.percentile != null && !isNaN(Number(percentile)) && (
                                <span className="block text-[11px] text-muted-foreground font-mono">
                                  {r.percentile - Number(percentile) > 0 ? `+${(r.percentile - Number(percentile)).toFixed(2)}%` : `${(r.percentile - Number(percentile)).toFixed(2)}%`} vs your score
                                </span>
                              )}
                            </div>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </section>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
