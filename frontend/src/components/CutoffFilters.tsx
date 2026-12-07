import { Search } from "lucide-react";
import { Field, inputClass, Select } from "./ui-kit";
import { BRANCHES, CAP_ROUND_OPTIONS, CATEGORY_OPTIONS, EXAMS, MAHA_DISTRICTS, MAHA_DIVISIONS, SEAT_TYPES, YEARS } from "@/lib/mock-data";
import type { CutoffFilters as F } from "@/lib/api";

export function CutoffFilters({ value, onChange, showRound }: { value: F; onChange: (v: F) => void; showRound?: boolean }) {
  const set = (k: keyof F) => (e: { target: { value: string } }) => onChange({ ...value, [k]: e.target.value });

  const onExamChange = (e: { target: { value: string } }) => {
    const newExam = e.target.value;
    const updates: Partial<F> = { exam: newExam as never };
    if (newExam === "JEE Main") {
      if (!value.category || value.category === "OPEN") {
        updates.category = "AI" as never;
      }
    } else if (newExam === "MHT-CET") {
      if (value.category === "AI") {
        updates.category = "OPEN" as never;
      }
    }
    onChange({ ...value, ...updates });
  };

  const isJee = value.exam === "JEE Main";
  const displayedCategories = isJee
    ? [
        { value: "AI", label: "All India (JEE Main Merit)" },
        { value: "OPEN", label: "Open / All Categories" },
      ]
    : CATEGORY_OPTIONS;

  return (
    <div className="grid gap-4 rounded-2xl border bg-card p-5 shadow-card sm:grid-cols-2 lg:grid-cols-4">
      <div className="sm:col-span-2">
        <Field label="Search by Name, City, or Code">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input className={`${inputClass} pl-9`} placeholder="e.g. Sangli, COEP, Miraj, 1002..." value={value.q ?? ""} onChange={set("q")} />
          </div>
        </Field>
      </div>

      <Field label="Division / Region">
        <Select options={MAHA_DIVISIONS} value={value.division ?? ""} onChange={set("division")} placeholder="All Divisions / Regions" />
      </Field>

      <Field label="District">
        <Select options={MAHA_DISTRICTS} value={value.district ?? ""} onChange={set("district")} placeholder="All Districts" />
      </Field>

      <Field label="Entrance Exam">
        <Select options={EXAMS} value={value.exam ?? ""} onChange={onExamChange} placeholder="MHT-CET & JEE Main" />
      </Field>

      <Field label="Branch / Discipline">
        <Select options={BRANCHES} value={value.branch ?? ""} onChange={set("branch")} placeholder={`All Branches (${BRANCHES.length})`} />
      </Field>

      <Field label="Academic Year">
        <Select
          options={YEARS.map((y) => ({ value: y, label: `${y}-${String((y + 1) % 100).padStart(2, "0")}` }))}
          value={value.year ?? ""}
          onChange={set("year")}
          placeholder="All Years"
        />
      </Field>

      <Field label="Category (Caste / Quota)">
        <Select options={displayedCategories} value={value.category ?? ""} onChange={set("category")} placeholder="All Categories" />
      </Field>

      {showRound ? (
        <Field label="CAP Allotment Round">
          <Select options={CAP_ROUND_OPTIONS} value={value.capRound ?? ""} onChange={set("capRound")} placeholder="All CAP Rounds" />
        </Field>
      ) : (
        <Field label="Seat Quota Level">
          <Select options={SEAT_TYPES} value={value.seatType ?? ""} onChange={set("seatType")} placeholder="All Seat Levels" />
        </Field>
      )}
    </div>
  );
}
