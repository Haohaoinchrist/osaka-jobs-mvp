import { createClient } from "@supabase/supabase-js";
import type { Db } from "@/lib/server-db";

const STATE_ID = "main";

export function hasSupabaseConfig() {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

function getSupabaseClient() {
  const url = process.env.SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceRoleKey) {
    throw new Error("Missing Supabase environment variables");
  }
  return createClient(url, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false
    }
  });
}

export async function readSupabaseDb(seedDb: Db): Promise<Db> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase.from("app_state").select("data").eq("id", STATE_ID).maybeSingle();
  if (error) throw error;
  if (!data?.data) {
    await writeSupabaseDb(seedDb);
    return seedDb;
  }
  const db = data.data as Partial<Db>;
  return {
    employers: db.employers ?? seedDb.employers,
    jobs: db.jobs ?? seedDb.jobs,
    applications: db.applications ?? [],
    users: db.users ?? [],
    sessions: db.sessions ?? []
  };
}

export async function writeSupabaseDb(db: Db) {
  const supabase = getSupabaseClient();
  const { error } = await supabase.from("app_state").upsert({
    id: STATE_ID,
    data: db,
    updated_at: new Date().toISOString()
  });
  if (error) throw error;
}
