"use server";
import { randomBytes } from "crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { QuoteStatus } from "@prisma/client";
import { db } from "./db";
import { requireAdmin } from "./auth";
const text = (min: number, max: number) => z.string().trim().min(min).max(max);
const quote = z.object({ company: text(2,150), contact: text(2,100), email: z.string().email().max(200), phone: text(6,30), products: text(5,3000), location: text(2,200), notes: text(0,2000) });
export async function requestQuote(f: FormData) {
  const r = quote.safeParse(Object.fromEntries(f));
  if (!r.success) redirect("/corporate-procurement?error=1");
  const recent = await db.quoteRequest.count({ where: { email: r.data.email, createdAt: { gt: new Date(Date.now() - 3600_000) } } });
  if (recent >= 3) redirect("/corporate-procurement?error=1");
  const ref = `RFQ-${randomBytes(4).toString("hex").toUpperCase()}`;
  await db.quoteRequest.create({ data: { ...r.data, ref } });
  redirect(`/corporate-procurement?ref=${ref}`);
}
export async function toggleFavourite(id: string, slug: string) {
  const jar = await cookies();
  const ids = (jar.get("favs")?.value ?? "").split(",").filter(Boolean);
  const next = ids.includes(id) ? ids.filter(x => x !== id) : [id, ...ids].slice(0, 50);
  jar.set("favs", next.join(","), { httpOnly: true, sameSite: "lax", path: "/", maxAge: 31536000 });
  redirect(`/listing/${encodeURIComponent(slug)}`);
}
export async function updateQuote(id: string, f: FormData) {
  await requireAdmin();
  const status = z.nativeEnum(QuoteStatus).parse(f.get("status"));
  await db.quoteRequest.update({ where: { id }, data: { status, internalNote: String(f.get("internalNote")).slice(0, 2000) } });
  redirect("/admin/quotes");
}
export async function saveSettings(f: FormData) {
  await requireAdmin();
  const data = { contactEmail: String(f.get("contactEmail")).trim(), contactPhone: String(f.get("contactPhone")).trim(), whatsapp: String(f.get("whatsapp")).replace(/\D/g, "") };
  await db.platformSettings.upsert({ where: { id: 1 }, update: data, create: { id: 1, ...data } });
  redirect("/admin/settings");
}
export async function addCategory(f: FormData) {
  await requireAdmin();
  const name = text(2,60).parse(f.get("name"));
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  await db.category.upsert({ where: { slug }, update: {}, create: { slug, name, description: String(f.get("description")).slice(0, 150) } });
  redirect("/admin/settings");
}
