import { Search } from "lucide-react";

interface HeaderProps {
  total: number;
  completed: number;
  overdue: number;
  search: string;
  onSearchChange: (value: string) => void;
}

function Stat({ label, value, tone }: { label: string; value: number; tone: string }) {
  return (
    <div className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5">
      <span className={`text-sm font-semibold ${tone}`}>{value}</span>
      <span className="text-xs text-slate-500">{label}</span>
    </div>
  );
}

export function Header({ total, completed, overdue, search, onSearchChange }: HeaderProps) {
  return (
    <header className="flex flex-col gap-4 border-b border-slate-200 bg-white/80 px-6 py-4 backdrop-blur sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-neutral-900 text-sm font-bold text-white">
          F
        </div>
        <h1 className="text-lg font-semibold tracking-tight text-slate-900">Flow</h1>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Stat label="tasks" value={total} tone="text-slate-700" />
        <Stat label="done" value={completed} tone="text-emerald-600" />
        <Stat label="overdue" value={overdue} tone="text-rose-600" />

        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" size={15} />
          <input
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search tasks…"
            className="w-48 rounded-lg border border-slate-200 bg-white py-1.5 pl-8 pr-3 text-sm outline-none transition-colors focus:border-neutral-400 focus:ring-2 focus:ring-neutral-200"
          />
        </div>
      </div>
    </header>
  );
}
