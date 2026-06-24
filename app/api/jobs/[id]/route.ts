import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/server-auth";
import { readDb, writeDb } from "@/lib/server-db";
import type { JobStatus } from "@/lib/types";

const validStatuses: JobStatus[] = ["pending_review", "published", "closed", "rejected"];

export async function GET(_request: NextRequest, { params }: { params: { id: string } }) {
  const db = await readDb();
  const job = db.jobs.find((item) => item.id === params.id);
  if (!job) return new NextResponse("Job not found", { status: 404 });
  return NextResponse.json(job);
}

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    await requireAdmin(request);
  } catch {
    return new NextResponse("Admin login required", { status: 403 });
  }

  const input = await request.json();
  if (!validStatuses.includes(input.status)) {
    return new NextResponse("Invalid job status", { status: 400 });
  }
  const db = await readDb();
  const job = db.jobs.find((item) => item.id === params.id);
  if (!job) return new NextResponse("Job not found", { status: 404 });
  const jobs = db.jobs.map((item) => (item.id === params.id ? { ...item, status: input.status } : item));
  await writeDb({ ...db, jobs });
  return NextResponse.json({ ...job, status: input.status });
}
