import "server-only";
import { cache } from "react";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "./db";
import { secret as readSecret } from "./secrets";

const COOKIE = "tb_admin";
function key() {
  const secret = readSecret("SESSION_SECRET");
  if (!secret || secret.length < 16) throw new Error("SESSION_SECRET must be set in .env (at least 16 characters).");
  return new TextEncoder().encode(secret);
}

export type Role = "OWNER" | "WORKER";
export type SessionUser = { id: string; name: string; username: string; role: Role };

export async function createSession(user: { id: string; sessionVersion: number }) {
  const token = await new SignJWT({ v: user.sessionVersion })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(user.id)
    .setIssuedAt()
    .setExpirationTime("14d")
    .sign(key());
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
  });
}

export async function destroySession() {
  (await cookies()).delete(COOKIE);
}

/** The signed-in staff member, or null. Checked against the database on every request. */
export const currentUser = cache(async (): Promise<SessionUser | null> => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key());
    if (!payload.sub) return null;
    const u = await db.user.findUnique({ where: { id: payload.sub } });
    if (!u || !u.active || u.sessionVersion !== payload.v) return null;
    return { id: u.id, name: u.name, username: u.username, role: u.role === "OWNER" ? "OWNER" : "WORKER" };
  } catch {
    return null;
  }
});

export async function requireUser() {
  const u = await currentUser();
  if (!u) redirect("/admin/login");
  return u;
}

/** Owners only: finance, settings and team. Workers are sent back to the dashboard. */
export async function requireOwner() {
  const u = await requireUser();
  if (u.role !== "OWNER") redirect("/admin");
  return u;
}

/** Any signed-in staff member. */
export const requireAdmin = requireUser;
