import Link from "next/link";
import { db, money } from "@/lib/db";
import { requireSeller } from "@/lib/seller";
export const metadata = { title: "Seller dashboard", robots: { index: false } };
export default async function Seller() {
  const { seller } = await requireSeller();
  const [rows, enquiries] = await Promise.all([
    db.listing.findMany({ where: { sellerId: seller.id, deletedAt: null }, orderBy: { createdAt: "desc" } }),
    db.enquiry.findMany({ where: { listing: { sellerId: seller.id } }, orderBy: { createdAt: "desc" }, take: 50, include: { listing: true } })]);
  return <div className="space-y-8"><div className="flex flex-wrap items-center justify-between gap-3"><h1 className="text-3xl font-semibold">{seller.name}</h1><Link href="/seller/listings/new" className="btn">Add listing</Link></div>
    <p className="text-muted">{rows.length} listings, {rows.filter(r => r.active).length} published, {rows.filter(r => !r.active).length} drafts, {enquiries.length} enquiries</p>
    <section><h2 className="text-xl font-semibold">Your listings</h2>{!rows.length && <p className="text-muted">No listings yet.</p>}
      <ul className="divide-y divide-line">{rows.map(l => <li key={l.id}><Link href={`/seller/listings/${l.id}`} className="flex justify-between gap-4 py-3 hover:text-brand"><span>{l.title}{!l.active && " (draft)"}</span><span>{money(l.priceMinor, l.currency)}</span></Link></li>)}</ul></section>
    <section><h2 className="text-xl font-semibold">Enquiries</h2>{!enquiries.length && <p className="text-muted">No enquiries yet.</p>}
      <ul className="divide-y divide-line">{enquiries.map(e => <li key={e.id} className="py-3"><p className="font-medium">{e.name} about {e.listing.title}</p><p>{e.message}</p><a href={`mailto:${e.email}`} className="text-brand">Reply by email: {e.email}</a> {e.phone}</li>)}</ul></section></div>;
}
