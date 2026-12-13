import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import { C } from "@/lib/site";
import { cookies } from "next/headers";
import { toggleFavourite } from "@/lib/more-actions";
import { db, publicWhere, conditions, availability, money } from "@/lib/db";
const schema = z.object({ name: z.string().trim().min(2).max(100), email: z.string().email().max(200), phone: z.string().max(30).optional(), message: z.string().trim().min(10).max(2000), website: z.string().max(0) });
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const l = await db.listing.findFirst({ where: { ...(await publicWhere()), slug }, include: { images: { orderBy: { position: "asc" }, take: 1 } } });
  if (!l) return {};
  return { title: l.title, description: l.description.slice(0, 155), openGraph: { title: l.title, images: l.images.map(i => i.url) } };
}
export default async function Page({ params, searchParams }: { params: Promise<{slug:string}>; searchParams: Promise<{sent?:string}> }) {
  const { slug } = await params; const { sent } = await searchParams;
  const l = await db.listing.findFirst({ where: { ...(await publicWhere()), slug }, include: { seller: true, images: { orderBy: { position: "asc" } } } });
  if (!l) notFound();
  const saved = ((await cookies()).get("favs")?.value ?? "").split(",").includes(l.id);
  const wa = l.seller.isHouse ? (await db.platformSettings.findUnique({ where: { id: 1 } }))?.whatsapp || C.wa : "";
  async function enquire(form: FormData) {
    "use server";
    const r = schema.safeParse(Object.fromEntries(form));
    const target = await db.listing.findFirst({ where: { ...(await publicWhere()), slug } });
    if (!r.success || !target) redirect(`/listing/${slug}?sent=0#contact`);
    const { website, ...data } = r.data;
    const recent = await db.enquiry.count({ where: { email: data.email, createdAt: { gt: new Date(Date.now() - 3600_000) } } });
    if (recent >= 5) redirect(`/listing/${slug}?sent=0#contact`);
    await db.enquiry.create({ data: { ...data, listingId: target.id } });
    redirect(`/listing/${slug}?sent=1#contact`);
  }
  return <article className="grid gap-8 pb-24 md:grid-cols-[3fr_2fr] md:gap-10 md:pb-0">
    <div className="flex snap-x gap-3 self-start overflow-x-auto">{l.images.length ? l.images.map(i => <img key={i.id} src={i.url} alt={l.title} className="aspect-[4/3] w-full shrink-0 snap-center rounded-2xl bg-soft object-contain" />)
      : <div className="grid aspect-[4/3] w-full place-items-center rounded-2xl bg-soft text-muted">Photo not available</div>}</div>
    <div><h1 className="text-3xl font-semibold">{l.title}</h1><p className="my-3 text-3xl font-semibold text-brand">{money(l.priceMinor,l.currency)}</p>
      <p className="text-muted">{conditions[l.condition]}, {availability[l.availability].toLowerCase()}{l.location && `, ${l.location}`}</p>
      <p className="mt-2">Sold by {l.seller.isHouse ? l.seller.name : <a className="text-brand" href={`/seller/${l.seller.slug}`}>{l.seller.name}</a>}{l.brand && `. Brand: ${l.brand}`}</p><a href="#contact" className="btn mt-4">Contact seller</a>
      {wa && <a className="ml-4 text-brand" href={`https://wa.me/${wa}?text=${encodeURIComponent("Enquiry about " + l.title)}`}>Ask on WhatsApp</a>}
      <form action={toggleFavourite.bind(null, l.id, slug)}><button className="mt-3 text-brand">{saved ? "Remove from favourites" : "Save to favourites"}</button></form>
      <p className="mt-6 whitespace-pre-line">{l.description}</p>
      <dl className="mt-6 divide-y divide-line">{Object.entries((l.specs ?? {}) as Record<string,string>).map(([k,v]) => <div key={k} className="flex justify-between gap-4 py-2"><dt className="text-muted">{k}</dt><dd>{String(v)}</dd></div>)}</dl>
      <form id="contact" action={enquire} className="mt-8 space-y-3"><h2 className="text-xl font-semibold">Send an enquiry</h2>
        {sent && <p role="status" className="rounded-lg bg-soft p-3">{sent === "1" ? "Enquiry sent." : "Enquiry not sent. Enter your name, a valid email and at least 10 characters."}</p>}
        <input name="name" aria-label="Name" placeholder="Name" required minLength={2} className="field" />
        <input name="email" type="email" aria-label="Email" placeholder="Email" required className="field" />
        <input name="phone" aria-label="Phone (optional)" placeholder="Phone (optional)" className="field" />
        <textarea name="message" aria-label="Message" placeholder="Message" required minLength={10} rows={4} className="field" />
        <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
        <button className="btn">Send enquiry</button></form></div>
    <div className="fixed inset-x-0 bottom-0 z-20 flex gap-3 border-t border-line bg-white p-3 md:hidden"><a href="#contact" className="btn flex-1 text-center">Contact seller</a>{wa && <a href={`https://wa.me/${wa}`} className="rounded-lg border border-line px-5 py-3 font-medium">WhatsApp</a>}</div>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "Product", name: l.title, description: l.description.slice(0, 500), image: l.images.map(i => i.url), brand: l.brand ? { "@type": "Brand", name: l.brand } : undefined,
      offers: { "@type": "Offer", priceCurrency: l.currency, price: (Number(l.priceMinor) / (l.currency === "XOF" ? 1 : 100)).toFixed(l.currency === "XOF" ? 0 : 2), availability: l.availability === "AVAILABLE" ? "https://schema.org/InStock" : l.availability === "OUT_OF_STOCK" ? "https://schema.org/OutOfStock" : l.availability === "DISCONTINUED" ? "https://schema.org/Discontinued" : undefined } }).replace(/</g, "\\u003c") }} /></article>;
}
