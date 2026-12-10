import { cookies } from "next/headers";
import { db, publicWhere } from "@/lib/db";
import { Grid } from "@/components/Card";
export const metadata = { title: "Favourites" };
export default async function Favourites() {
  const ids = ((await cookies()).get("favs")?.value ?? "").split(",").filter(Boolean);
  const items = await db.listing.findMany({ where: { ...(await publicWhere()), id: { in: ids } }, include: { images: { orderBy: { position: "asc" }, take: 1 } } });
  return <><h1 className="mb-6 text-3xl font-semibold">Favourites</h1><Grid items={items} /></>;
}
