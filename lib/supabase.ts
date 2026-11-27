import "server-only";
import { createClient } from "@supabase/supabase-js";

// Cliente usado apenas nas rotas /api (servidor).
// A chave service_role ignora o RLS, por isso nunca pode chegar ao navegador:
// o import "server-only" acima faz o build falhar se isso acontecer.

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
