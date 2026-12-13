"use server";
import bcrypt from "bcryptjs";
import { randomBytes } from "crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "./db";
import { startSession } from "./auth";
import { requireSeller, ownerWhere } from "./seller";

export async function login(f: FormData) {
  const user = await db.user.findUnique({ where: { email: String(f.get("email")).trim().toLowerCase() } });
  if (!user || (user.lockedUntil && user.lockedUntil > new Date())) redirect("/login?error=1");
  if (!(await bcrypt.compare(String(f.get("password")), user.passwordHash))) {
    const u = await db.user.update({ where: { id: user.id }, data: { failedLogins: { increment: 1 } } });
    if (u.failedLogins >= 5) await db.user.update({ where: { id: user.id }, data: { failedLogins: 0, lockedUntil: new Date(Date.now() + 15 * 60_000) } });
    redirect("/login?error=1");
  }
  await db.user.update({ where: { id: user.id }, data: { failedLogins: 0, lockedUntil: null } });
  await startSession(user.id);
  redirect(user.isAdmin ? "/admin" : "/account");
}
export async function logout() { (await cookies()).delete("session"); redirect("/login"); }

const schema = z.object({
  title: z.string().trim().min(3).max(150), description: z.string().trim().min(10).max(5000),
  price: z.string().regex(/^\d{1,12}(\.\d{1,2})?$/), currency: z.enum(["NGN","XOF","USD"]),
  condition: z.enum(["NEW","REFURBISHED","USED"]), availability: z.enum(["AVAILABLE","OUT_OF_STOCK","ON_REQUEST","DISCONTINUED"]),
  categoryId: z.string().min(1), brand: z.string().max(80), location: z.string().max(100), specs: z.string().max(3000),
});

async function upload(file: File) {
  const { SUPABASE_URL: base, SUPABASE_SECRET_KEY: key } = process.env;
  if (!base || !key) return null;
  const name = `${randomBytes(12).toString("hex")}.${file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg"}`;
  const r = await fetch(`${base}/storage/v1/object/listing-images/${name}`, { method: "POST", headers: { apikey: key, "Content-Type": file.type }, body: Buffer.from(await file.arrayBuffer()) });
  return r.ok ? `${base}/storage/v1/object/public/listing-images/${name}` : null;
}

export async function saveListing(id: string, f: FormData) {
  const a = await requireSeller();
  const base = a.admin ? "/admin/listings" : "/seller/listings";
  const fail = (m: string): never => redirect(`${base}/${id}?error=${encodeURIComponent(m)}`);
  if (id !== "new" && !(await db.listing.findFirst({ where: ownerWhere(a, id) }))) redirect("/account");
  const parsed = schema.safeParse(Object.fromEntries(f));
  if (!parsed.success) fail(`Check the field: ${parsed.error.issues[0].path[0]}`);
  const { price, specs, ...d } = parsed.data!;
  const [whole, frac = ""] = price.split(".");
  if (d.currency === "XOF" && frac) fail("XOF prices have no decimals");
  const files = f.getAll("photos").filter((x): x is File => x instanceof File && x.size > 0);
  if (files.some(x => !["image/jpeg","image/png","image/webp"].includes(x.type)) || files.reduce((n, x) => n + x.size, 0) > 3.5 * 1024 * 1024)
    fail("Photos must be JPG, PNG or WebP, 3.5 MB in total per save");
  const urls = await Promise.all(files.map(upload));
  if (urls.includes(null)) fail("Photo upload failed. Check the Supabase storage settings");
  const data = { ...d, active: f.get("active") === "on",
    priceMinor: d.currency === "XOF" ? BigInt(whole) : BigInt(whole + frac.padEnd(2, "0")),
    specs: Object.fromEntries(specs.split("\n").filter(l => l.includes(":")).map(l => { const i = l.indexOf(":"); return [l.slice(0, i).trim(), l.slice(i + 1).trim()]; })) };
  const count = id === "new" ? 0 : await db.image.count({ where: { listingId: id } });
  const images = { create: urls.map((url, i) => ({ url: url!, position: count + i })) };
  if (id === "new") {
    const slug = `${d.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 60)}-${randomBytes(3).toString("hex")}`;
    await db.listing.create({ data: { ...data, slug, sellerId: a.seller.id, images } });
  } else await db.listing.update({ where: { id }, data: { ...data, images } });
  redirect(a.admin ? "/admin" : "/seller");
}
export async function removeImage(imageId: string, listingId: string) {
  const a = await requireSeller();
  if (!(await db.listing.findFirst({ where: ownerWhere(a, listingId) }))) redirect("/account");
  await db.image.deleteMany({ where: { id: imageId, listingId } });
  redirect(`${a.admin ? "/admin/listings" : "/seller/listings"}/${listingId}`);
}
export async function removeListing(id: string) {
  const a = await requireSeller();
  if (!(await db.listing.findFirst({ where: ownerWhere(a, id) }))) redirect("/account");
  await db.listing.update({ where: { id }, data: { deletedAt: new Date(), active: false } });
  redirect(a.admin ? "/admin" : "/seller");
}
