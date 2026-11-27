import type { TASK_STATUSES } from "./task-schema";

export type TaskStatus = (typeof TASK_STATUSES)[number];

export type Task = {
  id: string;
  title: string;
  description: string | null;
  due_date: string;
  status: TaskStatus;
  created_at: string;
  updated_at: string;
};

export type ApiError = {
  error: string;
  fieldErrors?: Partial<Record<string, string[]>>;
};
