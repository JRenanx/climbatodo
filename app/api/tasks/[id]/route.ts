import { z } from "zod";
import { supabase, TASK_COLUMNS } from "@/lib/supabase";
import { jsonError, parseTaskBody, serverError } from "@/lib/api-helpers";

const NOT_FOUND = "Tarefa não encontrada.";

const isValidId = (id: string) => z.uuid().safeParse(id).success;

export async function PUT(request: Request, ctx: RouteContext<"/api/tasks/[id]">) {
  const { id } = await ctx.params;
  if (!isValidId(id)) return jsonError(404, NOT_FOUND);

  const parsed = await parseTaskBody(request);
  if (parsed.response) return parsed.response;

  const { data, error } = await supabase
    .from("tasks")
    .update(parsed.row)
    .eq("id", id)
    .select(TASK_COLUMNS)
    .maybeSingle();

  if (error) return serverError("editar tarefa", error);
  if (!data) return jsonError(404, NOT_FOUND);

  return Response.json(data);
}

export async function DELETE(_request: Request, ctx: RouteContext<"/api/tasks/[id]">) {
  const { id } = await ctx.params;
  if (!isValidId(id)) return jsonError(404, NOT_FOUND);

  const { data, error } = await supabase
    .from("tasks")
    .delete()
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error) return serverError("excluir tarefa", error);
  if (!data) return jsonError(404, NOT_FOUND);

  return new Response(null, { status: 204 });
}
