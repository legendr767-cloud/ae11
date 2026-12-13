import { PrismaClient, Prisma } from "@prisma/client";
const g = globalThis as unknown as { db?: PrismaClient };
export const db = g.db ?? new PrismaClient();
if (process.env.NODE_ENV !== "production") g.db = db;

/** Server-side rule: with marketplace mode off, only AE11 listings are public. */
export async function publicWhere(): Promise<Prisma.ListingWhereInput> {
  const s = await db.platformSettings.findUnique({ where: { id: 1 } });
  return { active: true, deletedAt: null, seller: s?.isMultiVendorEnabled ? { approved: true } : { isHouse: true } };
}
export const conditions = { NEW: "Brand new", REFURBISHED: "Certified refurbished", USED: "Used" };
export const availability = { AVAILABLE: "Available", OUT_OF_STOCK: "Out of stock", ON_REQUEST: "Available on request", DISCONTINUED: "Discontinued" };
export function money(minor: bigint, currency: string) {
  const f = new Intl.NumberFormat("en-NG", { style: "currency", currency });
  return f.format(Number(minor) / 10 ** (f.resolvedOptions().maximumFractionDigits ?? 2));
}
