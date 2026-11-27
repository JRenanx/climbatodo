import type { TaskInput } from "./task-schema";
import type { ApiError, Task } from "./types";

// Funções usadas pelos componentes (navegador) para falar com as rotas /api/tasks.

export class ApiRequestError extends Error {
  status: number;
  fieldErrors?: ApiError["fieldErrors"];

  constructor(message: string, status: number, fieldErrors?: ApiError["fieldErrors"]) {
    super(message);
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

/** Mensagem amigável para mostrar ao usuário a partir de qualquer erro. */
export function errorMessage(error: unknown): string {
  if (error instanceof ApiRequestError) return error.message;
  return "Algo deu errado. Tente novamente.";
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, {
      ...init,
      headers: { "Content-Type": "application/json", ...init?.headers },
    });
  } catch (error) {
    if (init?.signal?.aborted) throw error;
    throw new ApiRequestError("Sem conexão com o servidor. Verifique sua internet.", 0);
  }

  if (response.status === 204) return undefined as T;

  const body = await response.json().catch(() => null);
  if (!response.ok) {
    throw new ApiRequestError(
      body?.error ?? "Erro inesperado. Tente novamente.",
      response.status,
      body?.fieldErrors,
    );
  }
  return body as T;
}

export function listTasks(query: string, signal?: AbortSignal) {
  const params = query ? `?q=${encodeURIComponent(query)}` : "";
  return request<Task[]>(`/api/tasks${params}`, { signal });
}

export function createTask(input: TaskInput) {
  return request<Task>("/api/tasks", { method: "POST", body: JSON.stringify(input) });
}

export function updateTask(id: string, input: TaskInput) {
  return request<Task>(`/api/tasks/${id}`, { method: "PUT", body: JSON.stringify(input) });
}

export function deleteTask(id: string) {
  return request<void>(`/api/tasks/${id}`, { method: "DELETE" });
}

/** Monta o corpo do PUT a partir de uma tarefa existente (usado ao alternar o status). */
export function toTaskInput(task: Task): TaskInput {
  return {
    title: task.title,
    description: task.description ?? "",
    due_date: task.due_date,
    status: task.status,
  };
}
