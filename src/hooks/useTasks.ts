import { useCallback, useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import type { Priority, Status, Task } from "../types";

type TaskRow = {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  status: Status;
  priority: Priority;
  due_date: string | null;
  position: number;
  created_at: string;
  updated_at: string;
  task_labels: { label_id: string }[] | null;
};

function toTask(row: TaskRow): Task {
  return {
    id: row.id,
    user_id: row.user_id,
    title: row.title,
    description: row.description,
    status: row.status,
    priority: row.priority,
    due_date: row.due_date,
    position: row.position,
    created_at: row.created_at,
    updated_at: row.updated_at,
    label_ids: (row.task_labels ?? []).map((l) => l.label_id),
  };
}

export interface NewTaskInput {
  title: string;
  description?: string | null;
  priority?: Priority;
  due_date?: string | null;
  status?: Status;
  label_ids?: string[];
}

export function useTasks(userId: string | null) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    const { data, error: fetchError } = await supabase
      .from("tasks")
      .select("*, task_labels(label_id)")
      .order("position", { ascending: true });

    if (fetchError) {
      setError(fetchError.message);
    } else {
      setError(null);
      setTasks((data as TaskRow[]).map(toTask));
    }
    setLoading(false);
  }, [userId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const createTask = useCallback(
    async (input: NewTaskInput) => {
      if (!userId) return;
      const status = input.status ?? "todo";
      const columnTasks = tasks.filter((t) => t.status === status);
      const maxPosition = columnTasks.reduce(
        (max, t) => Math.max(max, t.position),
        0,
      );

      const { data, error: insertError } = await supabase
        .from("tasks")
        .insert({
          user_id: userId,
          title: input.title,
          description: input.description ?? null,
          priority: input.priority ?? "normal",
          due_date: input.due_date ?? null,
          status,
          position: maxPosition + 1,
        })
        .select()
        .single();

      if (insertError || !data) {
        setError(insertError?.message ?? "Failed to create task");
        return;
      }

      if (input.label_ids && input.label_ids.length > 0) {
        await supabase
          .from("task_labels")
          .insert(input.label_ids.map((label_id) => ({ task_id: data.id, label_id })));
      }

      await refresh();
    },
    [userId, tasks, refresh],
  );

  const updateTask = useCallback(
    async (
      id: string,
      patch: Partial<
        Pick<Task, "title" | "description" | "priority" | "due_date" | "status" | "position">
      >,
      label_ids?: string[],
    ) => {
      setTasks((prev) =>
        prev.map((t) => (t.id === id ? { ...t, ...patch, label_ids: label_ids ?? t.label_ids } : t)),
      );

      const { error: updateError } = await supabase
        .from("tasks")
        .update(patch)
        .eq("id", id);

      if (updateError) {
        setError(updateError.message);
        await refresh();
        return;
      }

      if (label_ids) {
        await supabase.from("task_labels").delete().eq("task_id", id);
        if (label_ids.length > 0) {
          await supabase
            .from("task_labels")
            .insert(label_ids.map((label_id) => ({ task_id: id, label_id })));
        }
      }
    },
    [refresh],
  );

  const deleteTask = useCallback(async (id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
    const { error: deleteError } = await supabase.from("tasks").delete().eq("id", id);
    if (deleteError) setError(deleteError.message);
  }, []);

  const moveTask = useCallback(
    async (id: string, status: Status, position: number) => {
      setTasks((prev) =>
        prev.map((t) => (t.id === id ? { ...t, status, position } : t)),
      );
      const { error: moveError } = await supabase
        .from("tasks")
        .update({ status, position })
        .eq("id", id);
      if (moveError) {
        setError(moveError.message);
        await refresh();
      }
    },
    [refresh],
  );

  return { tasks, loading, error, createTask, updateTask, deleteTask, moveTask, refresh };
}
