import { db } from "@/lib/db";
import { getUser } from "@/lib/auth";
import { applyToSell } from "@/lib/seller-actions";
import Link from "next/link";
export const metadata = { title: "Sell on AE11" };
export default async function Sell({ searchParams }: { searchParams: Promise<{error?:string}> }) {
  const [cfg, user, { error }] = await Promise.all([db.platformSettings.findUnique({ where: { id: 1 } }), getUser(), searchParams]);
  if (!cfg?.isMultiVendorEnabled) return <p className="text-lg">AE11 is not accepting new sellers right now.</p>;
  if (!user) return <p className="text-lg">Please <Link className="text-brand" href="/signup">create an account</Link> or <Link className="text-brand" href="/login">sign in</Link>, then come back to apply.</p>;
  return <form action={applyToSell} className="mx-auto max-w-lg space-y-3"><h1 className="text-3xl font-semibold">Sell on AE11</h1>
    <p className="text-muted">AE11 reviews every application. Approval is AE11’s own decision and is not a legal or business verification.</p>
    {error && <p role="alert" className="rounded-lg bg-soft p-3">Check your details and try again.</p>}
    <input name="name" aria-label="Business or seller name" placeholder="Business or seller name" required className="field" />
    <textarea name="description" aria-label="About your business" placeholder="About your business (10+ characters)" rows={4} required className="field" />
    <input name="phone" aria-label="Phone" placeholder="Phone" required className="field" /><button className="btn">Apply</button></form>;
}
