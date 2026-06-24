import { NextRequest, NextResponse } from "next/server";
import { createSession, ensureDefaultAdmin, publicUser, setSessionCookie, verifyPassword } from "@/lib/server-auth";
import { readDb } from "@/lib/server-db";

export async function POST(request: NextRequest) {
  await ensureDefaultAdmin();
  const input = await request.json();
  const email = String(input.email ?? "").trim().toLowerCase();
  const password = String(input.password ?? "");
  const db = await readDb();
  const user = db.users.find((item) => item.email.toLowerCase() === email);

  if (!user || !verifyPassword(password, user.passwordHash)) {
    return new NextResponse("Invalid email or password", { status: 401 });
  }

  const session = await createSession(user.id);
  const response = NextResponse.json(publicUser(user));
  setSessionCookie(response, session.id);
  return response;
}
