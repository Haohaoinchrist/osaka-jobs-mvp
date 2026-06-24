import { NextRequest, NextResponse } from "next/server";
import { createSession, createUser, publicUser, setSessionCookie } from "@/lib/server-auth";

export async function POST(request: NextRequest) {
  const input = await request.json();
  const name = String(input.name ?? "").trim();
  const email = String(input.email ?? "").trim().toLowerCase();
  const password = String(input.password ?? "");
  const role = input.role === "employer" ? "employer" : "worker";

  if (!name || !email || password.length < 8) {
    return new NextResponse("Name, email and an 8+ character password are required", { status: 400 });
  }

  try {
    const user = await createUser({ name, email, password, role });
    const session = await createSession(user.id);
    const response = NextResponse.json(publicUser(user), { status: 201 });
    setSessionCookie(response, session.id);
    return response;
  } catch (error) {
    if (error instanceof Error && error.message === "EMAIL_EXISTS") {
      return new NextResponse("Email already exists", { status: 409 });
    }
    return new NextResponse("Registration failed", { status: 500 });
  }
}
