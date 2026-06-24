import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser, requireAdmin, requireUser } from "@/lib/server-auth";
import { readDb, sortByNewest, writeDb } from "@/lib/server-db";
import type { Application, Worker } from "@/lib/types";

const makeId = () => crypto.randomUUID();
const now = () => new Date().toISOString();

export async function GET(request: NextRequest) {
  try {
    await requireAdmin(request);
  } catch {
    return new NextResponse("Admin login required", { status: 403 });
  }
  const db = await readDb();
  return NextResponse.json(sortByNewest(db.applications));
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireUser(request);
    if (user.role !== "worker" && user.role !== "admin") {
      return new NextResponse("Worker login required", { status: 403 });
    }
  } catch {
    return new NextResponse("Login required", { status: 401 });
  }

  const input = await request.json();
  const jobId = String(input.jobId ?? "");
  const workerInput = input.worker as Partial<Worker> | undefined;
  if (!jobId || !workerInput?.displayName || !workerInput?.contact || !workerInput?.availability || !workerInput?.residenceStatus) {
    return new NextResponse("Missing application fields", { status: 400 });
  }
  if (!workerInput.legalWorkConfirmed) {
    return new NextResponse("Legal work confirmation required", { status: 400 });
  }

  const db = await readDb();
  const job = db.jobs.find((item) => item.id === jobId && item.status === "published");
  if (!job) return new NextResponse("Job not available", { status: 404 });

  const worker: Worker = {
    id: makeId(),
    displayName: String(workerInput.displayName),
    contact: String(workerInput.contact),
    availability: String(workerInput.availability),
    residenceStatus: String(workerInput.residenceStatus),
    languages: String(workerInput.languages ?? ""),
    legalWorkConfirmed: true,
    createdAt: now()
  };
  const application: Application = {
    id: makeId(),
    jobId,
    workerId: worker.id,
    worker,
    status: "submitted",
    feeStatus: "unbilled",
    createdAt: now()
  };
  await writeDb({ ...db, applications: [application, ...db.applications] });
  return NextResponse.json(application, { status: 201 });
}
