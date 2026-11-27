import type { NextRequest } from "next/server";
import { supabase } from "@/lib/supabase";
import { parseTaskBody, serverError } from "@/lib/api-helpers";

// GET /api/tasks?q=termo  -> lista (com busca opcional) ordenada pela data prevista
export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q")?.trim() ?? "";

  let query = supabase
    .from("tasks")
    .select("*")
    .order("due_date", { ascending: true })
    .order("created_at", { ascending: true });

  if (q) {
    const pattern = `"%${escapeForIlike(q)}%"`;
    query = query.or(`title.ilike.${pattern},description.ilike.${pattern}`);
  }

  const { data, error } = await query;
  if (error) return serverError("listar tarefas", error);

  return Response.json(data);
}

// POST /api/tasks  -> cria uma tarefa
export async function POST(request: Request) {
  const parsed = await parseTaskBody(request);
  if (parsed.response) return parsed.response;

  const { data, error } = await supabase.from("tasks").insert(parsed.row).select().single();
  if (error) return serverError("criar tarefa", error);

  return Response.json(data, { status: 201 });
}

/**
 * Prepara o termo digitado para o filtro `or(... ilike ...)` do PostgREST:
 * 1. escapa % e _ para serem buscados literalmente (e não como curingas);
 * 2. escapa \ e " porque o valor vai entre aspas (aspas permitem vírgulas e
 *    parênteses no termo sem quebrar a sintaxe do filtro).
 */
function escapeForIlike(term: string) {
  const likeEscaped = term.replace(/[\\%_]/g, "\\$&");
  return likeEscaped.replace(/[\\"]/g, "\\$&");
}
