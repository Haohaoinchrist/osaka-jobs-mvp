import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/server-auth";
import { readDb, sortByNewest, writeDb } from "@/lib/server-db";
import type { Job } from "@/lib/types";

const requiredFields = [
  "companyName",
  "contactName",
  "employerContact",
  "titleJa",
  "titleZh",
  "location",
  "workDateTime",
  "wage",
  "paymentMethod",
  "descriptionJa",
  "descriptionZh"
];

const makeId = () => crypto.randomUUID();
const now = () => new Date().toISOString();

export async function GET(request: NextRequest) {
  const status = request.nextUrl.searchParams.get("status");
  const db = await readDb();
  const jobs = status ? db.jobs.filter((job) => job.status === status) : db.jobs;
  return NextResponse.json(sortByNewest(jobs));
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireUser(request);
    if (user.role !== "employer" && user.role !== "admin") {
      return new NextResponse("Employer login required", { status: 403 });
    }
  } catch {
    return new NextResponse("Login required", { status: 401 });
  }

  const input = await request.json();
  const missing = requiredFields.some((field) => !String(input[field] ?? "").trim());
  if (missing) {
    return new NextResponse("Missing required job fields", { status: 400 });
  }

  const db = await readDb();
  const employer = {
    id: makeId(),
    companyName: String(input.companyName),
    contactName: String(input.contactName),
    contactMethod: String(input.employerContact),
    reviewStatus: "pending" as const,
    createdAt: now()
  };
  const job: Job = {
    id: makeId(),
    employerId: employer.id,
    employerName: employer.companyName,
    titleJa: String(input.titleJa),
    titleZh: String(input.titleZh),
    location: String(input.location),
    workDateTime: String(input.workDateTime),
    wage: String(input.wage),
    paymentMethod: String(input.paymentMethod),
    descriptionJa: String(input.descriptionJa),
    descriptionZh: String(input.descriptionZh),
    transportSupport: input.transportSupport === "yes" || input.transportSupport === "no" ? input.transportSupport : "partial",
    japaneseRequired:
      input.japaneseRequired === "none" || input.japaneseRequired === "conversational" ? input.japaneseRequired : "basic",
    experienceRequired: input.experienceRequired === "yes" ? "yes" : "no",
    employerContact: String(input.employerContact),
    status: "pending_review",
    createdAt: now()
  };

  await writeDb({
    ...db,
    employers: [employer, ...db.employers],
    jobs: [job, ...db.jobs]
  });
  return NextResponse.json(job, { status: 201 });
}
