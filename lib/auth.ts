import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "./db";
function sign(v: string) {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 32) throw new Error("Set AUTH_SECRET (32+ characters)");
  return createHmac("sha256", s).update(v).digest("hex");
}
export async function startSession(userId: string) {
  const v = `${userId}.${Date.now() + 8 * 3600_000}`;
  (await cookies()).set("session", `${v}.${sign(v)}`, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 8 * 3600 });
}
export async function getUser() {
  const [id, exp, mac] = ((await cookies()).get("session")?.value ?? "").split(".");
  const good = id && exp && mac && Number(exp) > Date.now() && mac.length === 64 && timingSafeEqual(Buffer.from(mac), Buffer.from(sign(`${id}.${exp}`)));
  return good ? db.user.findUnique({ where: { id } }) : null;
}
export async function requireUser() { const u = await getUser(); if (!u) redirect("/login"); return u; }
export async function requireAdmin() { const u = await requireUser(); if (!u.isAdmin) redirect("/login"); return u; }
