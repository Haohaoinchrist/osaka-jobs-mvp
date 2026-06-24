import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";
import type { Application, Employer, Job, Session, User } from "@/lib/types";
import { seedEmployers, seedJobs } from "@/lib/seed";
import { hasSupabaseConfig, readSupabaseDb, writeSupabaseDb } from "@/lib/supabase-state";

export type Db = {
  employers: Employer[];
  jobs: Job[];
  applications: Application[];
  users: User[];
  sessions: Session[];
};

const dbPath = path.join(process.cwd(), "data", "db.json");

const seedDb: Db = {
  employers: seedEmployers,
  jobs: seedJobs,
  applications: [],
  users: [],
  sessions: []
};

export async function readDb(): Promise<Db> {
  if (hasSupabaseConfig()) {
    return readSupabaseDb(seedDb);
  }

  try {
    const raw = await readFile(dbPath, "utf8");
    const db = JSON.parse(raw) as Partial<Db>;
    return {
      employers: db.employers ?? seedEmployers,
      jobs: db.jobs ?? seedJobs,
      applications: db.applications ?? [],
      users: db.users ?? [],
      sessions: db.sessions ?? []
    };
  } catch {
    await writeDb(seedDb);
    return seedDb;
  }
}

export async function writeDb(db: Db) {
  if (hasSupabaseConfig()) {
    await writeSupabaseDb(db);
    return;
  }

  await mkdir(path.dirname(dbPath), { recursive: true });
  await writeFile(dbPath, JSON.stringify(db, null, 2), "utf8");
}

export function sortByNewest<T extends { createdAt: string }>(items: T[]) {
  return [...items].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
