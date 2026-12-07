import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Building, Calendar, MapPin } from "lucide-react";
import { useMemo, useState } from "react";
import { CutoffTable } from "@/components/CutoffTable";
import { Card, Empty, ErrorState, Field, Loading, MockBadge, Select } from "@/components/ui-kit";
import { getCollege, getCutoffs } from "@/lib/api";
import { CAP_ROUND_OPTIONS, CATEGORY_LABELS, CATEGORY_OPTIONS, cleanBranchName, EXAMS, YEARS } from "@/lib/mock-data";

export const Route = createFileRoute("/colleges/$id")({
  head: () => ({
    meta: [
      { title: "College Details — Maha Engineering" },
      { name: "description", content: "College information and historical CAP cutoff records." },
      { property: "og:title", content: "College Details & Cutoffs" },
      { property: "og:description", content: "View college information and available cutoff records." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: CollegeDetails,
});

function CollegeDetails() {
  const { id } = Route.useParams();
  const [exam, setExam] = useState("");
  const [branch, setBranch] = useState("");
  const [category, setCategory] = useState("");
  const [year, setYear] = useState("");
  const [capRound, setCapRound] = useState("");

  const college = useQuery({ queryKey: ["college", id], queryFn: () => getCollege(id) });

  // Filtered cutoffs query
  const cutoffs = useQuery({
    queryKey: ["cutoffs", id, branch, category, year, capRound, exam],
    queryFn: () =>
      getCutoffs({
        collegeId: id,
        branch,
        category: category as never,
        year: year ? Number(year) : "",
        capRound: capRound ? Number(capRound) : "",
        exam: exam as never,
      }),
  });

  // Query to discover all branches & categories actually available in this college
  const allCollegeCutoffs = useQuery({
    queryKey: ["college-all-cutoffs", id],
    queryFn: () => getCutoffs({ collegeId: id, limit: 5000 }),
    staleTime: 5 * 60 * 1000,
  });

  const c = college.data;

  // Only branches available in this specific college (cleaned & deduplicated)
  const availableBranches = useMemo(() => {
    const set = new Set<string>();
    (c?.courses || []).forEach((crs) => set.add(cleanBranchName(crs)));
    (allCollegeCutoffs.data || []).forEach((r) => {
      if (r.branch) set.add(cleanBranchName(r.branch));
      else if (r.course) set.add(cleanBranchName(r.course));
    });
    return Array.from(set).filter(Boolean).sort();
  }, [c?.courses, allCollegeCutoffs.data]);

  const handleExamChange = (val: string) => {
    setExam(val);
    if (val === "JEE Main") {
      setCategory("AI");
    } else if (category === "AI") {
      setCategory("");
    }
  };

  // Every available seat category (just like Find Colleges), tailored with this college's specific minority quota
  const categoryOptions = useMemo(() => {
    if (exam === "JEE Main") {
      return [{ value: "AI", label: "All India (JEE Main Merit / AI)" }];
    }
    const collegeMinority = c?.minority || (c?.status?.includes('Minority') ? c.status : '') || (c?.name?.toLowerCase().includes('walchand institute') ? 'Jain Minority' : '');

    const opts = CATEGORY_OPTIONS.map((opt) => {
      if (opt.value === 'MI') {
        return {
          value: 'MI',
          label: collegeMinority ? `Minority (${collegeMinority} / MI)` : 'Minority (Jain / Muslim / Linguistic)',
        };
      }
      return opt;
    });
    return [{ value: "AI", label: "All India (JEE Main Merit / AI)" }, ...opts];
  }, [exam, c?.minority, c?.status, c?.name]);

  if (college.isLoading) return <Loading />;
  if (college.error) return <ErrorState message={(college.error as Error).message} />;
  if (!c) return <Empty title="College not found" hint="It may have been removed or the link is incorrect." />;

  return (
    <div className="space-y-8">
      <Link to="/colleges" className="inline-flex items-center gap-1 text-sm font-medium text-primary"><ArrowLeft className="h-4 w-4" />All colleges</Link>
      <div className="rounded-3xl bg-nav p-8 text-nav-foreground shadow-lg">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-accent-teal/20 px-3 py-1 text-xs font-semibold text-accent-teal">{c.type}</span>
          <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-mono font-semibold text-accent-teal">Institute Code: {c.id}</span>
          {c.isMinority && (
            <span className="rounded-full bg-purple-500/25 px-3 py-1 text-xs font-semibold text-purple-200 border border-purple-400/40">
              {c.minority || 'Minority Quota'}
            </span>
          )}
        </div>
        <h1 className="mt-4 text-3xl font-bold md:text-4xl leading-tight">{c.name}</h1>
        <div className="mt-4 flex flex-wrap gap-5 text-sm text-nav-foreground/80">
          {(c.city || c.district) && (
            <span className="flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-accent-teal" />
              {c.location || (c.city && c.district && c.city.toLowerCase() === c.district.toLowerCase() ? c.district : [c.city, c.district].filter(Boolean).join(", "))}
              {c.division && <span className="text-xs opacity-75">· {c.division}</span>}
            </span>
          )}
          {c.university && (
            <span className="flex items-center gap-1.5"><Building className="h-4 w-4 text-accent-teal" />{c.university}</span>
          )}
          {c.established && c.established > 0 ? (
            <span className="flex items-center gap-1.5"><Calendar className="h-4 w-4 text-accent-teal" />Est. {c.established}</span>
          ) : null}
        </div>

        {c.courses && c.courses.length > 0 && (
          <div className="mt-6 pt-5 border-t border-white/10">
            <p className="text-xs font-semibold uppercase tracking-wider text-accent-teal mb-2">Offered Engineering Courses ({c.courses.length})</p>
            <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto pr-2">
              {c.courses.map((course) => (
                <span key={course} className="rounded-md bg-white/10 px-2 py-0.5 text-xs text-nav-foreground/90">
                  {course}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      <Card>
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold">Cutoff Records</h2>
            <p className="text-xs text-muted-foreground mt-0.5">Filter by branch, category, round, and academic year</p>
          </div>
          <MockBadge />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <Field label="Entrance Exam">
            <Select
              options={EXAMS}
              value={exam}
              onChange={(e) => handleExamChange(e.target.value)}
              placeholder="All Exams (CET & JEE)"
            />
          </Field>
          <Field label="Branch (Offered by this College)">
            <Select
              options={availableBranches}
              value={branch}
              onChange={(e) => setBranch(e.target.value)}
              placeholder={`All Branches (${availableBranches.length})`}
            />
          </Field>
          <Field label="Category (Caste / Quota)">
            <Select
              options={categoryOptions}
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="All Categories"
            />
          </Field>
          <Field label="Academic Year">
            <Select
              options={YEARS.map((y) => ({ value: y, label: `${y}-${String((y + 1) % 100).padStart(2, "0")}` }))}
              value={year}
              onChange={(e) => setYear(e.target.value)}
              placeholder="All Years"
            />
          </Field>
          <Field label="CAP Allotment Round">
            <Select
              options={CAP_ROUND_OPTIONS}
              value={capRound}
              onChange={(e) => setCapRound(e.target.value)}
              placeholder="All CAP Rounds"
            />
          </Field>
        </div>
      </Card>

      {cutoffs.isLoading ? (
        <Loading />
      ) : cutoffs.error ? (
        <ErrorState message={(cutoffs.error as Error).message} />
      ) : !cutoffs.data?.length ? (
        <Empty title="No cutoff records available" hint="Try selecting a different branch, category, or year." />
      ) : (
        <CutoffTable rows={cutoffs.data} hideCollege />
      )}
    </div>
  );
}
