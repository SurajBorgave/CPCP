import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { RotateCcw } from "lucide-react";
import { useMemo, useState } from "react";
import { CutoffFilters } from "@/components/CutoffFilters";
import { CutoffTable } from "@/components/CutoffTable";
import { btnOutline, Empty, ErrorState, Loading, MockBadge, PageHeader } from "@/components/ui-kit";
import { getCutoffs, type CutoffFilters as F } from "@/lib/api";

export const Route = createFileRoute("/cutoffs")({
  head: () => ({
    meta: [
      { title: "Cutoff Explorer — Maha Engineering" },
      { name: "description", content: "Searchable, sortable table of CAP round cutoffs by college, branch, category and year." },
      { property: "og:title", content: "Engineering Cutoff Explorer" },
      { property: "og:description", content: "Explore CAP cutoffs by percentile and rank." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Cutoffs,
});

// Default to the latest year in DB (2026-27) and first CAP round
const INITIAL: F = { year: 2026, category: "OPEN", capRound: 1 };

function Cutoffs() {
  const [f, setF] = useState<F>(INITIAL);
  const { data, isLoading, error } = useQuery({ queryKey: ["cutoffs", f], queryFn: () => getCutoffs(f) });

  const stats = useMemo(() => {
    if (!data || !data.length) return null;
    const colleges = new Set(data.map((r) => r.collegeId));
    const branches = new Set(data.map((r) => r.branch || r.course).filter(Boolean));
    return { colleges: colleges.size, branches: branches.size };
  }, [data]);

  return (
    <div className="space-y-6">
      <PageHeader title="Cutoff Explorer" subtitle="Click any column header to sort. Percentile and rank shown where available.">
        <div className="flex items-center gap-3">
          <MockBadge />
          <button className={btnOutline} onClick={() => setF(INITIAL)}>
            <RotateCcw className="h-4 w-4" />Reset filters
          </button>
        </div>
      </PageHeader>
      <CutoffFilters value={f} onChange={setF} showRound />
      {data && data.length > 0 && stats && (
        <div className="flex flex-wrap items-center gap-3 text-sm font-medium text-muted-foreground">
          <span>
            Showing <strong className="text-foreground">{data.length.toLocaleString()}</strong> cutoff records across{" "}
            <strong className="text-foreground">{stats.colleges}</strong> colleges and{" "}
            <strong className="text-foreground">{stats.branches}</strong> engineering disciplines
          </span>
        </div>
      )}
      {isLoading ? <Loading label="Loading cutoffs…" /> : error ? <ErrorState message={(error as Error).message} /> : !data?.length ? <Empty title="No cutoffs found" hint="Adjust or clear your filters." /> : <CutoffTable rows={data} />}
    </div>
  );
}
