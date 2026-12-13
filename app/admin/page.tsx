import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { db, money } from "@/lib/db";
import { logout } from "@/lib/actions";
export default async function Admin() {
  await requireAdmin();
  const [rows, enquiries] = await Promise.all([
    db.listing.findMany({ where: { deletedAt: null }, orderBy: { createdAt: "desc" }, take: 100 }),
    db.enquiry.findMany({ orderBy: { createdAt: "desc" }, take: 20, include: { listing: true } })]);
  return <div className="space-y-8">
    <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="text-3xl font-semibold">Admin</h1>
      <div className="flex gap-4"><Link href="/admin/sellers">Sellers</Link><Link href="/admin/quotes">Quote requests</Link><Link href="/admin/settings">Settings</Link><Link href="/admin/listings/new" className="btn">Add listing</Link><form action={logout}><button>Sign out</button></form></div></div>
    <section><h2 className="text-xl font-semibold">Listings</h2>{!rows.length && <p className="text-muted">No listings yet. Add your first one.</p>}
      <ul className="divide-y divide-line">{rows.map(l => <li key={l.id}><Link href={`/admin/listings/${l.id}`} className="flex justify-between gap-4 py-3 hover:text-brand"><span>{l.title}{!l.active && " (draft)"}</span><span>{money(l.priceMinor, l.currency)}</span></Link></li>)}</ul></section>
    <section><h2 className="text-xl font-semibold">Latest enquiries</h2>{!enquiries.length && <p className="text-muted">No enquiries yet.</p>}
      <ul className="divide-y divide-line">{enquiries.map(e => <li key={e.id} className="py-3"><p className="font-medium">{e.name} about {e.listing.title}</p><p>{e.message}</p><a href={`mailto:${e.email}`} className="text-brand">{e.email}</a> {e.phone}</li>)}</ul></section></div>;
}
