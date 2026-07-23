import { useMemo, useState } from "react";
import { useAuth } from "./hooks/useAuth";
import { useTasks } from "./hooks/useTasks";
import { useLabels } from "./hooks/useLabels";
import { Header } from "./components/Header";
import { FilterBar } from "./components/FilterBar";
import { Board } from "./components/Board";
import { TaskModal, type TaskFormValue } from "./components/TaskModal";
import { STATUSES, type Priority, type Status, type Task } from "./types";
import { getUrgency } from "./lib/dueDate";

type ModalState = { mode: "create"; status: Status } | { mode: "edit"; task: Task } | null;

function BoardSkeleton() {
  return (
    <div className="flex h-full gap-4">
      {STATUSES.map((s) => (
        <div key={s.id} className="w-72 shrink-0 animate-pulse rounded-2xl bg-slate-100/70 p-3">
          <div className="mb-3 h-4 w-20 rounded bg-slate-200" />
          <div className="space-y-2">
            <div className="h-16 rounded-xl bg-white" />
            <div className="h-16 rounded-xl bg-white" />
          </div>
        </div>
      ))}
    </div>
  );
}

function App() {
  const { userId, ready, error: authError } = useAuth();
  const { tasks, loading, error: tasksError, createTask, updateTask, deleteTask, moveTask } =
    useTasks(userId);
  const { labels, createLabel } = useLabels(userId);

  const [search, setSearch] = useState("");
  const [activeLabelIds, setActiveLabelIds] = useState<string[]>([]);
  const [activePriority, setActivePriority] = useState<Priority | null>(null);
  const [modal, setModal] = useState<ModalState>(null);

  const filteredTasks = useMemo(() => {
    return tasks.filter((t) => {
      if (search.trim() && !t.title.toLowerCase().includes(search.trim().toLowerCase())) {
        return false;
      }
      if (activePriority && t.priority !== activePriority) return false;
      if (activeLabelIds.length > 0 && !activeLabelIds.some((id) => t.label_ids.includes(id))) {
        return false;
      }
      return true;
    });
  }, [tasks, search, activePriority, activeLabelIds]);

  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.status === "done").length;
    const overdue = tasks.filter(
      (t) => t.status !== "done" && getUrgency(t.due_date) === "overdue",
    ).length;
    return { total, completed, overdue };
  }, [tasks]);

  function toggleLabelFilter(id: string) {
    setActiveLabelIds((prev) => (prev.includes(id) ? prev.filter((l) => l !== id) : [...prev, id]));
  }

  function handleSave(value: TaskFormValue) {
    if (modal?.mode === "edit") {
      updateTask(
        modal.task.id,
        {
          title: value.title,
          description: value.description || null,
          priority: value.priority,
          due_date: value.due_date || null,
        },
        value.label_ids,
      );
    } else if (modal?.mode === "create") {
      createTask({
        title: value.title,
        description: value.description || null,
        priority: value.priority,
        due_date: value.due_date || null,
        status: modal.status,
        label_ids: value.label_ids,
      });
    }
    setModal(null);
  }

  function handleDelete() {
    if (modal?.mode === "edit") {
      deleteTask(modal.task.id);
      setModal(null);
    }
  }

  const error = authError || tasksError;

  return (
    <div className="flex h-screen flex-col bg-slate-50">
      <Header
        total={stats.total}
        completed={stats.completed}
        overdue={stats.overdue}
        search={search}
        onSearchChange={setSearch}
      />
      <FilterBar
        labels={labels}
        activeLabelIds={activeLabelIds}
        onToggleLabel={toggleLabelFilter}
        activePriority={activePriority}
        onSetPriority={setActivePriority}
        onManageLabels={() => setModal({ mode: "create", status: "todo" })}
      />

      {error && (
        <div className="border-b border-rose-200 bg-rose-50 px-6 py-2 text-sm text-rose-600">
          {error}
        </div>
      )}

      <main className="flex-1 overflow-hidden px-6 py-4">
        {!ready || loading ? (
          <BoardSkeleton />
        ) : (
          <Board
            tasks={filteredTasks}
            labels={labels}
            onOpen={(task) => setModal({ mode: "edit", task })}
            onAdd={(status) => setModal({ mode: "create", status })}
            onMove={moveTask}
          />
        )}
      </main>

      {modal && (
        <TaskModal
          statusTitle={
            STATUSES.find((s) => s.id === (modal.mode === "edit" ? modal.task.status : modal.status))
              ?.title ?? ""
          }
          task={modal.mode === "edit" ? modal.task : null}
          labels={labels}
          onClose={() => setModal(null)}
          onSave={handleSave}
          onDelete={modal.mode === "edit" ? handleDelete : undefined}
          onCreateLabel={createLabel}
        />
      )}
    </div>
  );
}

export default App;
