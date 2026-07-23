export type Status = "todo" | "in_progress" | "in_review" | "done";
export type Priority = "low" | "normal" | "high";

export const STATUSES: { id: Status; title: string }[] = [
  { id: "todo", title: "To Do" },
  { id: "in_progress", title: "In Progress" },
  { id: "in_review", title: "In Review" },
  { id: "done", title: "Done" },
];

export interface Label {
  id: string;
  user_id: string;
  name: string;
  color: string;
  created_at: string;
}

export interface Task {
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
  label_ids: string[];
}
