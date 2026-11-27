import "server-only";
import { z } from "zod";
import { taskSchema } from "./task-schema";
import type { ApiError } from "./types";

export function jsonError(status: number, error: string, fieldErrors?: ApiError["fieldErrors"]) {
  return Response.json({ error, fieldErrors } satisfies ApiError, { status });
}

export function serverError(context: string, cause: unknown) {
  console.error(`[api] ${context}:`, cause);
  return jsonError(500, "Não foi possível concluir a operação. Tente novamente.");
}

/**
 * Lê o corpo JSON e valida com o mesmo schema do formulário.
 * Retorna a linha pronta para o banco ou uma resposta 400.
 */
export async function parseTaskBody(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return { response: jsonError(400, "Corpo da requisição não é um JSON válido.") };
  }

  const result = taskSchema.safeParse(body);
  if (!result.success) {
    return {
      response: jsonError(400, "Dados inválidos.", z.flattenError(result.error).fieldErrors),
    };
  }

  const { title, description, due_date, status } = result.data;
  // Descrição vazia é gravada como null.
  return { row: { title, description: description || null, due_date, status } };
}
