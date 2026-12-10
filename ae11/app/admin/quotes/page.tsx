import { QuoteStatus } from "@prisma/client";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { updateQuote } from "@/lib/more-actions";
export default async function Quotes() {
  await requireAdmin();
  const rows = await db.quoteRequest.findMany({ orderBy: { createdAt: "desc" }, take: 50 });
  return <div className="space-y-6"><h1 className="text-3xl font-semibold">Quote requests</h1>{!rows.length && <p className="text-muted">No requests yet.</p>}
    {rows.map(q => <article key={q.id} className="space-y-2 border-b border-line pb-6"><h2 className="font-semibold">{q.ref}: {q.company}</h2>
      <p>{q.contact}, <a className="text-brand" href={`mailto:${q.email}`}>{q.email}</a>, {q.phone}. Deliver to {q.location}</p><p className="whitespace-pre-line">{q.products}</p><p className="text-muted">{q.notes}</p>
      <form action={updateQuote.bind(null, q.id)} className="flex flex-col gap-2 sm:flex-row"><select name="status" aria-label="Status" defaultValue={q.status} className="field">{Object.values(QuoteStatus).map(s => <option key={s} value={s}>{s.replaceAll("_"," ").toLowerCase()}</option>)}</select>
        <input name="internalNote" aria-label="Internal note" placeholder="Internal note" defaultValue={q.internalNote} className="field" /><button className="btn">Save</button></form></article>)}</div>;
}
