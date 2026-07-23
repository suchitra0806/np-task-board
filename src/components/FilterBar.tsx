import { Tag, X } from "lucide-react";
import type { Label, Priority } from "../types";

const PRIORITIES: Priority[] = ["low", "normal", "high"];

interface FilterBarProps {
  labels: Label[];
  activeLabelIds: string[];
  onToggleLabel: (id: string) => void;
  activePriority: Priority | null;
  onSetPriority: (p: Priority | null) => void;
  onManageLabels: () => void;
}

export function FilterBar({
  labels,
  activeLabelIds,
  onToggleLabel,
  activePriority,
  onSetPriority,
  onManageLabels,
}: FilterBarProps) {
  const hasFilters = activeLabelIds.length > 0 || activePriority;

  return (
    <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 bg-white px-6 py-2.5">
      <div className="flex items-center gap-1 text-xs font-medium text-slate-400">
        <Tag size={13} />
        Filter
      </div>

      {labels.map((label) => {
        const active = activeLabelIds.includes(label.id);
        return (
          <button
            key={label.id}
            type="button"
            onClick={() => onToggleLabel(label.id)}
            className="rounded-full px-2.5 py-1 text-xs font-medium transition-all"
            style={{
              backgroundColor: active ? label.color : `${label.color}14`,
              color: active ? "white" : label.color,
            }}
          >
            {label.name}
          </button>
        );
      })}

      <button
        type="button"
        onClick={onManageLabels}
        className="rounded-full border border-dashed border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-400 hover:border-slate-400 hover:text-slate-600"
      >
        + Label
      </button>

      <span className="mx-1 h-4 w-px bg-slate-200" />

      {PRIORITIES.map((p) => (
        <button
          key={p}
          type="button"
          onClick={() => onSetPriority(activePriority === p ? null : p)}
          className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize transition-colors ${
            activePriority === p
              ? "bg-slate-800 text-white"
              : "bg-slate-100 text-slate-500 hover:bg-slate-200"
          }`}
        >
          {p}
        </button>
      ))}

      {hasFilters && (
        <button
          type="button"
          onClick={() => {
            activeLabelIds.forEach(onToggleLabel);
            onSetPriority(null);
          }}
          className="flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium text-slate-400 hover:text-slate-700"
        >
          <X size={12} />
          Clear
        </button>
      )}
    </div>
  );
}
