import { db } from "@/lib/db";
export const metadata = { title: "Contact" };
export default async function Contact() {
  const s = await db.platformSettings.findUnique({ where: { id: 1 } });
  return <div className="space-y-3 text-lg"><h1 className="text-3xl font-semibold">Contact AE11</h1>
    {s?.contactEmail && <p><a className="text-brand" href={`mailto:${s.contactEmail}`}>{s.contactEmail}</a></p>}
    {s?.contactPhone && <p><a className="text-brand" href={`tel:${s.contactPhone}`}>{s.contactPhone}</a></p>}
    {s?.whatsapp && <p><a className="text-brand" href={`https://wa.me/${s.whatsapp}`}>Chat on WhatsApp</a></p>}
    {!s?.contactEmail && !s?.contactPhone && !s?.whatsapp && <p className="text-muted">Contact details will appear here soon.</p>}</div>;
}
