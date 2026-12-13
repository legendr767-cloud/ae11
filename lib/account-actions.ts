"use server";
import bcrypt from "bcryptjs";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "./db";
import { requireUser, startSession } from "./auth";
const pw = z.string().min(10).max(200);
export async function signup(f: FormData) {
  const r = z.object({ email: z.string().email().max(200), password: pw }).safeParse(Object.fromEntries(f));
  if (!r.success) redirect("/signup?error=1");
  const email = r.data.email.toLowerCase();
  if (await db.user.findUnique({ where: { email } })) redirect("/signup?error=2");
  const u = await db.user.create({ data: { email, passwordHash: await bcrypt.hash(r.data.password, 12) } });
  await startSession(u.id);
  redirect("/account");
}
export async function changePassword(f: FormData) {
  const u = await requireUser();
  const next = pw.safeParse(f.get("next"));
  if (!next.success || f.get("next") !== f.get("confirm")) redirect("/account?error=1");
  if (!(await bcrypt.compare(String(f.get("current")), u.passwordHash))) redirect("/account?error=2");
  await db.user.update({ where: { id: u.id }, data: { passwordHash: await bcrypt.hash(next.data, 12) } });
  redirect("/account?ok=1");
}
export async function setLang(lang: string) {
  (await cookies()).set("lang", lang === "fr" ? "fr" : "en", { path: "/", maxAge: 31536000, sameSite: "lax" });
  const ref = (await headers()).get("referer");
  const u = ref ? new URL(ref) : null;
  redirect(u ? u.pathname + u.search : "/");
}
