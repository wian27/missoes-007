import { createSupabaseContext } from "npm:@supabase/server@1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "https://wian27.github.io",
  "Access-Control-Allow-Headers": "authorization, apikey, x-client-info, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Max-Age": "86400",
  "Vary": "Origin"
};

function json(body: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" }
  });
}

export default {
  async fetch(request: Request): Promise<Response> {
    if (request.method === "OPTIONS") {
      return new Response("ok", { headers: corsHeaders });
    }

    if (request.method !== "POST") {
      return json({ error: "Método não permitido." }, 405);
    }

    const { data: context, error: authError } =
      await createSupabaseContext(request, { auth: "user" });

    if (authError || !context?.userClaims?.id) {
      return json({ error: "Entre na sua conta para solicitar a exclusão." }, 401);
    }

    const userId = context.userClaims.id;
    const { error: deleteError } =
      await context.supabaseAdmin.auth.admin.deleteUser(userId);

    if (deleteError) {
      console.error("Falha ao excluir conta:", deleteError.message);
      return json({ error: "Não foi possível concluir a exclusão. Tente novamente." }, 500);
    }

    return json({ success: true });
  }
};
