import type { MetadataRoute } from "next";
import { db, publicWhere } from "@/lib/db";
export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.SITE_URL ?? "http://localhost:3000";
  const rows = await db.listing.findMany({ where: await publicWhere(), select: { slug: true, updatedAt: true }, take: 5000 });
  return [...["", "/marketplace", "/about", "/contact", "/corporate-procurement"].map(p => ({ url: base + p })),
    ...rows.map(r => ({ url: `${base}/listing/${r.slug}`, lastModified: r.updatedAt }))];
}
