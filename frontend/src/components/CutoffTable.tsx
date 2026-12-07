import { Link } from "@tanstack/react-router";
import { ArrowUpDown } from "lucide-react";
import { useMemo, useState } from "react";
import type { CutoffRecord } from "@/lib/mock-data";

type Key = "collegeName" | "branch" | "category" | "percentile" | "rank" | "year" | "capRound";

interface ColumnDef {
  key: Key;
  label: string;
  sortable: boolean;
}

const COLS: ColumnDef[] = [
  { key: "collegeName", label: "College (Code & Name)", sortable: true },
  { key: "branch", label: "Engineering Discipline", sortable: false },
  { key: "category", label: "Seat Category", sortable: false },
  { key: "percentile", label: "Cutoff %", sortable: true },
  { key: "rank", label: "State Merit Rank", sortable: true },
  { key: "year", label: "Exam & Year", sortable: false },
  { key: "capRound", label: "CAP Round", sortable: false },
];

function renderCategoryBadge(r: CutoffRecord) {
  const cat = r.category;
  if (cat === "AI") {
    return (
      <span
        className="rounded-md bg-blue-500/10 text-blue-700 dark:text-blue-300 px-2 py-0.5 text-xs font-semibold"
        title="All India Quota (All India Seats via JEE Main score)"
      >
        All India (AI)
      </span>
    );
  }
  if (cat === "MI") {
    return (
      <span
        className="rounded-md bg-purple-500/10 text-purple-700 dark:text-purple-300 px-2 py-0.5 text-xs font-semibold"
        title={r.seatType || "Minority Quota"}
      >
        {r.seatType && r.seatType.toLowerCase().includes("minority") ? r.seatType : "Minority (MI)"}
      </span>
    );
  }
  if (cat === "TFWS") {
    return (
      <span
        className="rounded-md bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 px-2 py-0.5 text-xs font-semibold"
        title="Tuition Fee Waiver Scheme (100% tuition fee waived)"
      >
        TFWS
      </span>
    );
  }
  return (
    <span className="rounded-md bg-secondary px-2 py-0.5 text-xs font-semibold text-secondary-foreground">
      {cat}
    </span>
  );
}

export function CutoffTable({ rows, hideCollege, pageSize = 25 }: { rows: CutoffRecord[]; hideCollege?: boolean; pageSize?: number }) {
  const [sort, setSort] = useState<{ key: Key; dir: 1 | -1 }>({ key: "percentile", dir: -1 });
  const [limit, setLimit] = useState(pageSize);
  const sorted = useMemo(() => [...rows].sort((a, b) => {
    const x = a[sort.key] ?? -Infinity, y = b[sort.key] ?? -Infinity;
    return (x < y ? -1 : x > y ? 1 : 0) * sort.dir;
  }), [rows, sort]);
  const cols = hideCollege ? COLS.filter((c) => c.key !== "collegeName") : COLS;
  return (
    <div className="overflow-hidden rounded-2xl border bg-card shadow-card">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] text-sm">
          <thead className="bg-secondary text-left text-secondary-foreground">
            <tr>
              {cols.map((c) => (
                <th key={c.key} className="px-4 py-3 font-semibold">
                  {c.sortable ? (
                    <button
                      className="inline-flex items-center gap-1 hover:text-foreground transition-colors"
                      onClick={() => setSort((s) => ({ key: c.key, dir: s.key === c.key ? (-s.dir as 1 | -1) : -1 }))}
                    >
                      {c.label}
                      <ArrowUpDown className={`h-3.5 w-3.5 ${sort.key === c.key ? "text-primary" : "text-muted-foreground/60"}`} />
                    </button>
                  ) : (
                    <span>{c.label}</span>
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sorted.slice(0, limit).map((r) => (
              <tr key={r.id} className="border-t transition hover:bg-muted/60">
                {!hideCollege && (
                  <td className="px-4 py-3 font-medium">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-primary bg-primary/10 px-1.5 py-0.5 rounded shrink-0">
                        {r.collegeId}
                      </span>
                      <Link to="/colleges/$id" params={{ id: r.collegeId }} className="text-primary hover:underline line-clamp-1">
                        {r.collegeName}
                      </Link>
                    </div>
                  </td>
                )}
                <td className="px-4 py-3">
                  {r.course && r.branch && r.course !== r.branch ? (
                    <>
                      <span className="text-muted-foreground">{r.course}</span> {r.branch}
                    </>
                  ) : (
                    <span className="font-medium text-foreground">{r.branch || r.course}</span>
                  )}
                </td>
                <td className="px-4 py-3">{renderCategoryBadge(r)}</td>
                <td className="px-4 py-3 font-bold tabular-nums text-foreground">{r.percentile != null ? `${r.percentile.toFixed(2)}%` : "—"}</td>
                <td className="px-4 py-3 tabular-nums text-muted-foreground">{r.rank?.toLocaleString() ?? "—"}</td>
                <td className="px-4 py-3 text-muted-foreground">{r.exam} · {r.year}</td>
                <td className="px-4 py-3 font-semibold">Round {r.capRound}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t px-4 py-3 text-sm text-muted-foreground">
        <span>
          Showing <strong className="text-foreground">{Math.min(limit, sorted.length).toLocaleString()}</strong> of{" "}
          <strong className="text-foreground">{sorted.length.toLocaleString()}</strong> records
        </span>
        {limit < sorted.length ? (
          <div className="flex items-center gap-2">
            <button
              className="rounded-md border border-input bg-background px-2.5 py-1 text-xs font-semibold hover:bg-accent transition"
              onClick={() => setLimit((l) => Math.min(l + 50, sorted.length))}
            >
              +50 More
            </button>
            <button
              className="rounded-md border border-input bg-background px-2.5 py-1 text-xs font-semibold hover:bg-accent transition"
              onClick={() => setLimit((l) => Math.min(l + 250, sorted.length))}
            >
              +250 More
            </button>
            <button
              className="rounded-md bg-primary/10 px-3 py-1 text-xs font-semibold text-primary hover:bg-primary/20 transition"
              onClick={() => setLimit(sorted.length)}
            >
              Show All ({sorted.length.toLocaleString()})
            </button>
          </div>
        ) : sorted.length > pageSize ? (
          <button
            className="text-xs font-semibold text-primary hover:underline"
            onClick={() => setLimit(pageSize)}
          >
            Show Less (First {pageSize})
          </button>
        ) : null}
      </div>
    </div>
  );
}
