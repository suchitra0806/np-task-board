import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { Plus } from "lucide-react";
import type { Label, Status, Task } from "../types";
import { TaskCard } from "./TaskCard";

const COLUMN_ACCENT: Record<Status, string> = {
  todo: "bg-slate-400",
  in_progress: "bg-blue-500",
  in_review: "bg-amber-500",
  done: "bg-emerald-500",
};

interface ColumnProps {
  status: Status;
  title: string;
  tasks: Task[];
  labels: Label[];
  onOpen: (task: Task) => void;
  onAdd: (status: Status) => void;
}

export function Column({ status, title, tasks, labels, onOpen, onAdd }: ColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id: status });

  return (
    <div className="flex h-full w-72 shrink-0 flex-col rounded-2xl bg-slate-100/70 p-3">
      <div className="mb-3 flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <span className={`h-2 w-2 rounded-full ${COLUMN_ACCENT[status]}`} />
          <h2 className="text-sm font-semibold text-slate-700">{title}</h2>
          <span className="rounded-full bg-slate-200 px-1.5 py-0.5 text-[11px] font-medium text-slate-500">
            {tasks.length}
          </span>
        </div>
        <button
          type="button"
          onClick={() => onAdd(status)}
          className="rounded-md p-1 text-slate-400 transition-colors hover:bg-slate-200 hover:text-slate-700"
          aria-label={`Add task to ${title}`}
        >
          <Plus size={16} />
        </button>
      </div>

      <div
        ref={setNodeRef}
        className={`flex min-h-[120px] flex-1 flex-col gap-2 overflow-y-auto rounded-xl p-1 transition-colors ${
          isOver ? "bg-neutral-200/60 ring-2 ring-neutral-300" : ""
        }`}
      >
        <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
          {tasks.length === 0 && (
            <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-slate-300 py-8 text-center text-xs text-slate-400">
              No tasks yet
            </div>
          )}
          {tasks.map((task) => (
            <TaskCard key={task.id} task={task} labels={labels} onOpen={onOpen} />
          ))}
        </SortableContext>
      </div>
    </div>
  );
}
