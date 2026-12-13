import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireSeller, ownerWhere } from "@/lib/seller";
import { ListingForm } from "@/components/ListingForm";
export default async function Edit({ params, searchParams }: { params: Promise<{id:string}>; searchParams: Promise<{error?:string}> }) {
  const a = await requireSeller();
  const [{ id }, { error }, cats] = await Promise.all([params, searchParams, db.category.findMany()]);
  const l = id === "new" ? null : await db.listing.findFirst({ where: ownerWhere(a, id), include: { images: { orderBy: { position: "asc" } } } });
  if (id !== "new" && !l) notFound();
  return <ListingForm id={id} l={l} cats={cats} error={error} />;
}
