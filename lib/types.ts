import type { TASK_STATUSES } from "./task-schema";

export type TaskStatus = (typeof TASK_STATUSES)[number];

/** Uma tarefa como vem do banco / da API. */
export type Task = {
  id: string;
  title: string;
  description: string | null;
  due_date: string; // "AAAA-MM-DD"
  status: TaskStatus;
  created_at: string;
  updated_at: string;
};

/** Formato das respostas de erro da API. */
export type ApiError = {
  error: string;
  fieldErrors?: Partial<Record<string, string[]>>;
};
