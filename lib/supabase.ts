import "server-only";
import { createClient } from "@supabase/supabase-js";

export const TASK_COLUMNS = "id, title, description, due_date, status, created_at, updated_at";

const url = process.env.SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceRoleKey) {
  throw new Error(
    "Variáveis SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY não configuradas. Veja o .env.example.",
  );
}

export const supabase = createClient(url, serviceRoleKey, {
  auth: { persistSession: false },
});
