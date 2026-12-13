import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { ListingForm } from "@/components/ListingForm";
export default async function Edit({ params, searchParams }: { params: Promise<{id:string}>; searchParams: Promise<{error?:string}> }) {
  await requireAdmin();
  const [{ id }, { error }, cats] = await Promise.all([params, searchParams, db.category.findMany()]);
  const l = id === "new" ? null : await db.listing.findFirst({ where: { id, deletedAt: null }, include: { images: { orderBy: { position: "asc" } } } });
  if (id !== "new" && !l) notFound();
  return <ListingForm id={id} l={l} cats={cats} error={error} />;
}
