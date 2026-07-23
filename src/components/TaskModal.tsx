import { useEffect, useState } from "react";
import { Trash2, X } from "lucide-react";
import type { Label, Priority, Task } from "../types";

const LABEL_COLORS = ["#6366f1", "#ef4444", "#f59e0b", "#10b981", "#0ea5e9", "#a855f7"];

export interface TaskFormValue {
  title: string;
  description: string;
  priority: Priority;
  due_date: string;
  label_ids: string[];
}

interface TaskModalProps {
  statusTitle: string;
  task: Task | null;
  labels: Label[];
  onClose: () => void;
  onSave: (value: TaskFormValue) => void;
  onDelete?: () => void;
  onCreateLabel: (name: string, color: string) => Promise<Label | null>;
}

export function TaskModal({
  statusTitle,
  task,
  labels,
  onClose,
  onSave,
  onDelete,
  onCreateLabel,
}: TaskModalProps) {
  const [title, setTitle] = useState(task?.title ?? "");
  const [description, setDescription] = useState(task?.description ?? "");
  const [priority, setPriority] = useState<Priority>(task?.priority ?? "normal");
  const [dueDate, setDueDate] = useState(task?.due_date ?? "");
  const [labelIds, setLabelIds] = useState<string[]>(task?.label_ids ?? []);
  const [newLabelName, setNewLabelName] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  async function handleAddLabel() {
    const name = newLabelName.trim();
    if (!name) return;
    const color = LABEL_COLORS[labels.length % LABEL_COLORS.length];
    const created = await onCreateLabel(name, color);
    if (created) setLabelIds((prev) => [...prev, created.id]);
    setNewLabelName("");
  }

  function handleSubmit() {
    if (!title.trim()) return;
    setSaving(true);
    onSave({ title: title.trim(), description, priority, due_date: dueDate, label_ids: labelIds });
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-500">
            {task ? statusTitle : `New task · ${statusTitle}`}
          </span>
          <button onClick={onClose} className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700">
            <X size={18} />
          </button>
        </div>

        <input
          autoFocus
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Task title"
          className="mb-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-base font-medium outline-none focus:border-neutral-400 focus:ring-2 focus:ring-neutral-200"
        />

        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Add a description…"
          rows={3}
          className="mb-4 w-full resize-none rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-neutral-400 focus:ring-2 focus:ring-neutral-200"
        />

        <div className="mb-4 grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-500">Priority</label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as Priority)}
              className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm outline-none focus:border-neutral-400"
            >
              <option value="low">Low</option>
              <option value="normal">Normal</option>
              <option value="high">High</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-500">Due date</label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm outline-none focus:border-neutral-400"
            />
          </div>
        </div>

        <div className="mb-5">
          <label className="mb-1.5 block text-xs font-medium text-slate-500">Labels</label>
          <div className="flex flex-wrap gap-1.5">
            {labels.map((label) => {
              const active = labelIds.includes(label.id);
              return (
                <button
                  key={label.id}
                  type="button"
                  onClick={() =>
                    setLabelIds((prev) =>
                      active ? prev.filter((id) => id !== label.id) : [...prev, label.id],
                    )
                  }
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
          </div>
          <div className="mt-2 flex gap-1.5">
            <input
              value={newLabelName}
              onChange={(e) => setNewLabelName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), handleAddLabel())}
              placeholder="New label name"
              className="flex-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs outline-none focus:border-neutral-400"
            />
            <button
              type="button"
              onClick={handleAddLabel}
              className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50"
            >
              Add
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between">
          {task && onDelete ? (
            <button
              type="button"
              onClick={onDelete}
              className="flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-sm font-medium text-rose-500 hover:bg-rose-50"
            >
              <Trash2 size={14} /> Delete
            </button>
          ) : (
            <span />
          )}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg px-3.5 py-1.5 text-sm font-medium text-slate-500 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={!title.trim() || saving}
              onClick={handleSubmit}
              className="rounded-lg bg-neutral-900 px-3.5 py-1.5 text-sm font-medium text-white shadow-sm hover:bg-black disabled:opacity-40"
            >
              {task ? "Save changes" : "Create task"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
