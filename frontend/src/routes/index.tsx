import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, BarChart3, Building2, GitCompare, Search, Sparkles } from "lucide-react";
import { useState } from "react";
import { btnPrimary, Card, MockBadge } from "@/components/ui-kit";
import { getColleges, getCutoffs } from "@/lib/api";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dashboard — Maha Engineering Admissions Portal" },
      { name: "description", content: "Search Maharashtra engineering colleges, explore CAP cutoffs and get admission recommendations." },
      { property: "og:title", content: "Maha Engineering — College Prediction & Counselling" },
      { property: "og:description", content: "Search colleges, explore cutoffs and find your Dream, Moderate and Safe options." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Dashboard,
});

const QUICK = [
  { to: "/colleges", icon: Building2, title: "Find Colleges", text: "Filter by exam, branch, category and seat type." },
  { to: "/cutoffs", icon: BarChart3, title: "Cutoff Explorer", text: "Sortable CAP round cutoffs across years." },
  { to: "/compare", icon: GitCompare, title: "Compare Colleges", text: "Side-by-side courses and cutoffs." },
  { to: "/recommendations", icon: Sparkles, title: "Recommendations", text: "Dream, Moderate and Safe picks from your score." },
] as const;

function Dashboard() {
  const [q, setQ] = useState("");
  const navigate = useNavigate();
  // Fetch live stats from backend (falls back to mock automatically on failure)
  const colleges = useQuery({ queryKey: ["colleges", {}], queryFn: () => getColleges() });
  const cutoffs = useQuery({ queryKey: ["cutoffs-stats", { year: 2026, capRound: 1 }], queryFn: () => getCutoffs({ year: 2026, capRound: 1 }) });

  return (
    <div className="space-y-12">
      <section className="relative overflow-hidden rounded-3xl bg-nav px-6 py-14 text-nav-foreground md:px-12">
        <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-accent-teal/25 blur-3xl" />
        <div className="relative max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-widest text-accent-teal">Maharashtra Engineering Admissions</p>
          <h1 className="mt-3 text-4xl font-bold leading-tight md:text-5xl">Find the right college for your score.</h1>
          <p className="mt-4 text-nav-foreground/75">Explore colleges, past CAP cutoffs, and personalised admission chances — all in one place.</p>
          <form className="mt-8 flex flex-col gap-2 sm:flex-row" onSubmit={(e) => { e.preventDefault(); navigate({ to: "/colleges", search: { q } }); }}>
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by college name, city, district, or code (e.g. Sangli, COEP, 1002)…" className="h-12 w-full rounded-xl bg-background pl-10 pr-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-accent-teal" />
            </div>
            <button className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-accent-teal px-6 font-semibold text-nav transition hover:brightness-105">Search <ArrowRight className="h-4 w-4" /></button>
          </form>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {QUICK.map(({ to, icon: Icon, title, text }) => (
          <Link key={to} to={to} className="group rounded-2xl border bg-card p-6 shadow-card transition hover:-translate-y-0.5 hover:border-ring">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-secondary text-primary"><Icon className="h-5 w-5" /></span>
            <h3 className="mt-4 font-semibold text-foreground">{title}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{text}</p>
            <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary">Open <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></span>
          </Link>
        ))}
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <Card>
          <p className="text-sm text-muted-foreground">Colleges listed</p>
          <p className="mt-1 font-display text-3xl font-bold text-primary">
            {colleges.isLoading ? "…" : (colleges.data?.length ?? 0).toLocaleString()}
          </p>
        </Card>
        <Card>
          <p className="text-sm text-muted-foreground">Cutoff records (2026 R1)</p>
          <p className="mt-1 font-display text-3xl font-bold text-primary">
            {cutoffs.isLoading ? "…" : (cutoffs.data?.length ?? 0).toLocaleString()}
          </p>
        </Card>
        <Card>
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">Data source</p>
            <MockBadge />
          </div>
          <p className="mt-2 text-sm text-foreground">
            {colleges.isLoading ? "Connecting to backend…" : "Official Maharashtra CAP cutoff data from CET Cell."}
          </p>
        </Card>
      </section>

      <section className="rounded-2xl border bg-secondary/60 p-8 md:flex md:items-center md:justify-between">
        <div><h2 className="text-2xl font-bold text-foreground">Know your percentile?</h2><p className="mt-1 text-muted-foreground">Get colleges grouped by your admission chances.</p></div>
        <Link to="/recommendations" className={`${btnPrimary} mt-4 md:mt-0`}>Get recommendations <ArrowRight className="h-4 w-4" /></Link>
      </section>
    </div>
  );
}
