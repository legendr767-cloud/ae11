"use server";
import { randomBytes } from "crypto";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "./db";
import { requireAdmin, requireUser } from "./auth";
const apply = z.object({ name: z.string().trim().min(2).max(100), description: z.string().trim().min(10).max(1000), phone: z.string().trim().min(6).max(30) });
export async function applyToSell(f: FormData) {
  const user = await requireUser();
  const cfg = await db.platformSettings.findUnique({ where: { id: 1 } });
  if (!cfg?.isMultiVendorEnabled) redirect("/sell");
  if (await db.seller.findUnique({ where: { userId: user.id } })) redirect("/account");
  const r = apply.safeParse(Object.fromEntries(f));
  if (!r.success) redirect("/sell?error=1");
  const slug = `${r.data.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 40)}-${randomBytes(3).toString("hex")}`;
  await db.seller.create({ data: { ...r.data, slug, userId: user.id } });
  redirect("/account");
}
export async function setSellerStatus(id: string, status: "APPROVED" | "REJECTED" | "SUSPENDED" | "PENDING") {
  await requireAdmin();
  const s = z.enum(["APPROVED", "REJECTED", "SUSPENDED", "PENDING"]).parse(status);
  await db.seller.updateMany({ where: { id, isHouse: false }, data: { status: s, approved: s === "APPROVED" } });
  redirect("/admin/sellers");
}
export async function toggleVendorMode(enabled: boolean) {
  await requireAdmin();
  await db.platformSettings.upsert({ where: { id: 1 }, update: { isMultiVendorEnabled: enabled }, create: { id: 1, isMultiVendorEnabled: enabled } });
  redirect("/admin/settings");
}
