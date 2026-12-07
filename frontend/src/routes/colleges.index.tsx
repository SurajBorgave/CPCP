import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { MapPin } from "lucide-react";
import { useEffect, useState } from "react";
import { CutoffFilters } from "@/components/CutoffFilters";
import { Empty, ErrorState, Loading, MockBadge, PageHeader } from "@/components/ui-kit";
import { getColleges, type CutoffFilters as F } from "@/lib/api";

export const Route = createFileRoute("/colleges/")({
  validateSearch: (s: Record<string, unknown>): { q?: string | undefined } => ({ q: typeof s['q'] === "string" ? s['q'] : undefined }),
  head: () => ({
    meta: [
      { title: "Find Colleges — Maha Engineering" },
      { name: "description", content: "Search and filter Maharashtra engineering colleges by exam, branch, category and seat type." },
      { property: "og:title", content: "Find Engineering Colleges in Maharashtra" },
      { property: "og:description", content: "Filter colleges by exam, course, branch, year, category and seat type." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: FindColleges,
});

function formatLocation(city?: string, district?: string) {
  if (!city && !district) return "Maharashtra";
  if (!city) return district ?? "";
  if (!district) return city;
  if (city.toLowerCase() === district.toLowerCase()) return district;
  return `${city}, ${district}`;
}

function FindColleges() {
  const { q } = Route.useSearch();
  const [f, setF] = useState<F>({ q: q ?? "" });

  // Sync search param when changed via URL or navigation from home
  useEffect(() => {
    if (q !== undefined) {
      setF((prev) => ({ ...prev, q: q ?? "" }));
    }
  }, [q]);

  const { data, isLoading, error } = useQuery({ queryKey: ["colleges", f], queryFn: () => getColleges(f) });
  return (
    <div>
      <PageHeader title="Find Colleges" subtitle="Search and narrow down Maharashtra engineering colleges by name, city, district, code, or preferences.">
        <MockBadge />
      </PageHeader>
      <CutoffFilters value={f} onChange={setF} />
      <div className="mt-8">
        {isLoading ? (
          <Loading label="Searching colleges…" />
        ) : error ? (
          <ErrorState message={(error as Error).message} />
        ) : !data?.length ? (
          <Empty title="No colleges match" hint="Try searching for another college name, city, or clearing a filter." />
        ) : (
          <div>
            <div className="mb-4 text-sm font-medium text-muted-foreground">
              Found <strong className="text-foreground">{data.length}</strong> engineering institutes
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {data.map((c) => (
                <Link
                  key={c.id}
                  to="/colleges/$id"
                  params={{ id: c.id }}
                  className="rounded-2xl border bg-card p-5 shadow-card transition hover:-translate-y-0.5 hover:border-ring flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-semibold text-secondary-foreground">{c.type}</span>
                        {c.isMinority && (
                          <span className="rounded-full bg-purple-500/15 px-2 py-0.5 text-[11px] font-semibold text-purple-700 dark:text-purple-300">
                            {c.minority || "Minority"}
                          </span>
                        )}
                      </div>
                      <span className="font-mono text-xs text-muted-foreground font-semibold">Code: {c.id}</span>
                    </div>
                    <h3 className="mt-3 font-semibold leading-snug text-foreground line-clamp-2">{c.name}</h3>
                  </div>
                  <div className="mt-4 pt-3 border-t space-y-1">
                    <p className="flex items-center gap-1.5 text-sm">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-primary" />
                      <span className="font-medium text-foreground">{c.location || formatLocation(c.city, c.district)}</span>
                      {c.division && <span className="text-xs text-muted-foreground">· {c.division}</span>}
                    </p>
                    {c.university && (
                      <p className="text-xs text-muted-foreground truncate pl-5">
                        {c.university}
                      </p>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
