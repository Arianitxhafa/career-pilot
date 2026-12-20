import { createClient } from "@supabase/supabase-js";

/**
 * Health check that touches the database. A daily Vercel Cron job (vercel.json) calls it, so the
 * free Supabase project never sits idle long enough to be paused.
 */
export async function GET() {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );

  // Row Level Security hides every row from an anonymous caller, but the query still runs in Postgres.
  const { error } = await supabase.from("profiles").select("user_id", { head: true, count: "exact" }).limit(1);

  return Response.json(
    { ok: !error, at: new Date().toISOString() },
    { status: error ? 503 : 200, headers: { "Cache-Control": "no-store" } },
  );
}
