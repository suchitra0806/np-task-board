import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { CalendarClock } from "lucide-react";
import type { Label, Task } from "../types";
import { dueDateLabel, getUrgency } from "../lib/dueDate";

const PRIORITY_DOT: Record<Task["priority"], string> = {
  low: "bg-slate-400",
  normal: "bg-blue-500",
  high: "bg-rose-500",
};

const PRIORITY_LABEL: Record<Task["priority"], string> = {
  low: "Low",
  normal: "Normal",
  high: "High",
};

const URGENCY_STYLE: Record<string, string> = {
  overdue: "bg-rose-50 text-rose-600 border-rose-200",
  soon: "bg-amber-50 text-amber-700 border-amber-200",
  none: "bg-slate-50 text-slate-500 border-slate-200",
};

interface TaskCardProps {
  task: Task;
  labels: Label[];
  onOpen: (task: Task) => void;
  dragging?: boolean;
}

export function TaskCard({ task, labels, onOpen, dragging }: TaskCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: task.id, data: { status: task.status } });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };

  const taskLabels = labels.filter((l) => task.label_ids.includes(l.id));
  const urgency = getUrgency(task.due_date);

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={() => !isDragging && onOpen(task)}
      className={`group touch-none select-none cursor-grab rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md active:cursor-grabbing ${
        dragging ? "rotate-2 shadow-lg ring-2 ring-neutral-400" : ""
      }`}
    >
      <div className="mb-2 flex items-start justify-between gap-2">
        <span className={`mt-1 h-2 w-2 shrink-0 rounded-full ${PRIORITY_DOT[task.priority]}`} title={PRIORITY_LABEL[task.priority]} />
        <p className="flex-1 text-sm font-medium leading-snug text-slate-800">{task.title}</p>
      </div>

      {taskLabels.length > 0 && (
        <div className="mb-2 flex flex-wrap gap-1">
          {taskLabels.map((label) => (
            <span
              key={label.id}
              className="rounded-full px-2 py-0.5 text-[11px] font-medium"
              style={{ backgroundColor: `${label.color}1a`, color: label.color }}
            >
              {label.name}
            </span>
          ))}
        </div>
      )}

      {task.due_date && (
        <div
          className={`inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[11px] font-medium ${URGENCY_STYLE[urgency]}`}
        >
          <CalendarClock size={12} />
          {dueDateLabel(task.due_date)}
        </div>
      )}
    </div>
  );
}
