import { format, isPast, isToday, isTomorrow, parseISO } from "date-fns";

export type Urgency = "overdue" | "soon" | "none";

export function getUrgency(dueDate: string | null): Urgency {
  if (!dueDate) return "none";
  const date = parseISO(dueDate);
  if (isPast(date) && !isToday(date)) return "overdue";
  if (isToday(date) || isTomorrow(date)) return "soon";
  return "none";
}

export function formatDueDate(dueDate: string): string {
  return format(parseISO(dueDate), "MMM d");
}

export function dueDateLabel(dueDate: string): string {
  const date = parseISO(dueDate);
  if (isToday(date)) return "Today";
  if (isTomorrow(date)) return "Tomorrow";
  return formatDueDate(dueDate);
}
