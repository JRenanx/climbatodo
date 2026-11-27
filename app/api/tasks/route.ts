import type { NextRequest } from "next/server";
import { supabase } from "@/lib/supabase";
import { parseTaskBody, serverError } from "@/lib/api-helpers";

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

export async function POST(request: Request) {
  const parsed = await parseTaskBody(request);
  if (parsed.response) return parsed.response;

  const { data, error } = await supabase.from("tasks").insert(parsed.row).select().single();
  if (error) return serverError("criar tarefa", error);

  return Response.json(data, { status: 201 });
}

function escapeForIlike(term: string) {
  const likeEscaped = term.replace(/[\\%_]/g, "\\$&");
  return likeEscaped.replace(/[\\"]/g, "\\$&");
}
