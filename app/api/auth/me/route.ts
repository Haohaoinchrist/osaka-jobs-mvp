import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser, publicUser } from "@/lib/server-auth";

export async function GET(request: NextRequest) {
  const user = await getCurrentUser(request);
  return NextResponse.json({ user: user ? publicUser(user) : null });
}
