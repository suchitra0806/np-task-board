import { STATUSES, type Status, type Task } from "../types";

export function groupTasks(tasks: Task[]): Record<Status, Task[]> {
  const map = Object.fromEntries(
    STATUSES.map((s) => [s.id, [] as Task[]]),
  ) as Record<Status, Task[]>;

  for (const task of tasks) {
    map[task.status].push(task);
  }
  for (const status of STATUSES) {
    map[status.id].sort((a, b) => a.position - b.position);
  }
  return map;
}
