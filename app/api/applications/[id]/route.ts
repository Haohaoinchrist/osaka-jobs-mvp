import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/server-auth";
import { readDb, writeDb } from "@/lib/server-db";
import type { ApplicationStatus } from "@/lib/types";

const validStatuses: ApplicationStatus[] = ["submitted", "introduced", "accepted", "worked", "cancelled"];

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    await requireAdmin(request);
  } catch {
    return new NextResponse("Admin login required", { status: 403 });
  }

  const input = await request.json();
  if (!validStatuses.includes(input.status)) {
    return new NextResponse("Invalid application status", { status: 400 });
  }
  const db = await readDb();
  const application = db.applications.find((item) => item.id === params.id);
  if (!application) return new NextResponse("Application not found", { status: 404 });
  const applications = db.applications.map((item) => {
    if (item.id !== params.id) return item;
    return {
      ...item,
      status: input.status,
      feeStatus: input.status === "worked" ? "billed" : item.feeStatus
    };
  });
  await writeDb({ ...db, applications });
  return NextResponse.json(applications.find((item) => item.id === params.id));
}
