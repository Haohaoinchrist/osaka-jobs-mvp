"use client";

import type { PublicUser, UserRole } from "@/lib/types";

async function authRequest<T>(url: string, body?: unknown): Promise<T> {
  const response = await fetch(url, {
    method: body ? "POST" : "GET",
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined
  });
  if (!response.ok) throw new Error(await response.text());
  return response.json() as Promise<T>;
}

export function getCurrentUserClient() {
  return authRequest<{ user: PublicUser | null }>("/api/auth/me");
}

export function loginClient(email: string, password: string) {
  return authRequest<PublicUser>("/api/auth/login", { email, password });
}

export function registerClient(input: { name: string; email: string; password: string; role: UserRole }) {
  return authRequest<PublicUser>("/api/auth/register", input);
}

export function logoutClient() {
  return authRequest<{ ok: true }>("/api/auth/logout", {});
}
