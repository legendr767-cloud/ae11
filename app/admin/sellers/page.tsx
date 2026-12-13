import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { setSellerStatus } from "@/lib/seller-actions";
export default async function Sellers() {
  await requireAdmin();
  const rows = await db.seller.findMany({ where: { isHouse: false }, orderBy: { name: "asc" }, include: { user: true, _count: { select: { listings: true } } } });
  const btn = (id: string, s: "APPROVED" | "REJECTED" | "SUSPENDED", label: string) => <form action={setSellerStatus.bind(null, id, s)}><button className="rounded-lg border border-line px-3 py-1.5 hover:border-brand">{label}</button></form>;
  return <div className="space-y-6"><h1 className="text-3xl font-semibold">Sellers</h1>{!rows.length && <p className="text-muted">No applications yet.</p>}
    {rows.map(s => <article key={s.id} className="space-y-2 border-b border-line pb-5"><h2 className="font-semibold">{s.name} <span className="font-normal text-muted">({s.status.toLowerCase()}, {s._count.listings} listings)</span></h2>
      <p>{s.description}</p><p className="text-muted">{s.user?.email}, {s.phone}</p>
      <div className="flex gap-2">{s.status !== "APPROVED" && btn(s.id, "APPROVED", s.status === "SUSPENDED" ? "Restore" : "Approve")}{s.status === "PENDING" && btn(s.id, "REJECTED", "Reject")}{s.status === "APPROVED" && btn(s.id, "SUSPENDED", "Suspend")}</div></article>)}</div>;
}
