import { notFound } from "next/navigation";
import { db, publicWhere } from "@/lib/db";
import { Grid } from "@/components/Card";
export default async function Profile({ params }: { params: Promise<{slug:string}> }) {
  const { slug } = await params;
  const s = await db.seller.findFirst({ where: { slug, approved: true } });
  if (!s) notFound();
  const items = await db.listing.findMany({ where: { ...(await publicWhere()), sellerId: s.id }, orderBy: { createdAt: "desc" }, take: 48, include: { images: { orderBy: { position: "asc" }, take: 1 } } });
  return <><h1 className="text-3xl font-semibold">{s.name}</h1><p className="mb-6 mt-2 max-w-2xl text-muted">{s.description}</p><Grid items={items} /></>;
}
