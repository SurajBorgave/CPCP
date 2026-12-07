import { Link } from "@tanstack/react-router";
import { GraduationCap, Menu, X } from "lucide-react";
import { useState } from "react";

const LINKS = [
  { to: "/", label: "Dashboard" },
  { to: "/colleges", label: "Find Colleges" },
  { to: "/cutoffs", label: "Cutoff Explorer" },
  { to: "/compare", label: "Compare" },
  { to: "/recommendations", label: "Recommendations" },
] as const;

export function SiteNav() {
  const [open, setOpen] = useState(false);
  const cls = "rounded-lg px-3 py-2 text-sm font-medium text-nav-foreground/80 transition hover:bg-nav-foreground/10 hover:text-nav-foreground";
  const active = { className: "bg-nav-foreground/15 text-nav-foreground" };
  return (
    <header className="sticky top-0 z-40 bg-nav text-nav-foreground shadow-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
        <Link to="/" className="flex items-center gap-2 font-display text-lg font-bold">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-accent-teal text-nav"><GraduationCap className="h-5 w-5" /></span>
          Maha Engineering
        </Link>
        <nav className="hidden gap-1 md:flex">
          {LINKS.map((l) => <Link key={l.to} to={l.to} className={cls} activeProps={active} activeOptions={{ exact: l.to === "/" }}>{l.label}</Link>)}
        </nav>
        <button className="md:hidden" onClick={() => setOpen(!open)} aria-label="Toggle menu">{open ? <X /> : <Menu />}</button>
      </div>
      {open && (
        <nav className="flex flex-col gap-1 border-t border-nav-foreground/10 px-4 py-3 md:hidden">
          {LINKS.map((l) => <Link key={l.to} to={l.to} onClick={() => setOpen(false)} className={cls} activeProps={active} activeOptions={{ exact: l.to === "/" }}>{l.label}</Link>)}
        </nav>
      )}
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t bg-card">
      <div className="mx-auto max-w-7xl px-4 py-8 text-sm text-muted-foreground">
        © {new Date().getFullYear()} Maha Engineering — College Prediction & Counselling Portal. Cutoff figures are indicative; always verify with official CET Cell publications.
      </div>
    </footer>
  );
}
