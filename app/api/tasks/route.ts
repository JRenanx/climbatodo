import type { NextRequest } from "next/server";
import { supabase, TASK_COLUMNS } from "@/lib/supabase";
import { parseTaskBody, serverError } from "@/lib/api-helpers";

export async function GET(request: NextRequest) {
  const q = normalizeSearch(request.nextUrl.searchParams.get("q") ?? "");

  let query = supabase
    .from("tasks")
    .select(TASK_COLUMNS)
    .order("due_date", { ascending: true })
    .order("created_at", { ascending: true });

  if (q) {
    query = query.ilike("search_text", `%${escapeLikePattern(q)}%`);
  }

  const { data, error } = await query;
  if (error) return serverError("listar tarefas", error);

  return Response.json(data);
}

export async function POST(request: Request) {
  const parsed = await parseTaskBody(request);
  if (parsed.response) return parsed.response;

  const { data, error } = await supabase
    .from("tasks")
    .insert(parsed.row)
    .select(TASK_COLUMNS)
    .single();
  if (error) return serverError("criar tarefa", error);

  return Response.json(data, { status: 201 });
}

function normalizeSearch(term: string) {
  return term
    .trim()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
}

function escapeLikePattern(term: string) {
  return term.replace(/[\\%_]/g, "\\$&");
}
