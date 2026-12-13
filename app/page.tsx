import Link from "next/link";
import { db, publicWhere } from "@/lib/db";
import { Row } from "@/components/Card";
import { tr } from "@/lib/i18n";
export default async function Home() {
  const t = await tr(); const where = await publicWhere();
  const inc = { images: { orderBy: { position: "asc" as const }, take: 1 } };
  const [cats, recent, brands] = await Promise.all([db.category.findMany({ orderBy: { name: "asc" } }),
    db.listing.findMany({ where, orderBy: { createdAt: "desc" }, take: 12, include: inc }),
    db.listing.findMany({ where: { ...where, brand: { not: null } }, distinct: ["brand"], select: { brand: true }, take: 12 })]);
  const rows = await Promise.all(cats.slice(0, 4).map(async c => ({ c, items: await db.listing.findMany({ where: { ...where, categoryId: c.id }, orderBy: { createdAt: "desc" }, take: 10, include: inc }) })));
  const trust = [["Wide range","Office, IT and audio-visual equipment"],["Direct contact","Message the seller or use WhatsApp"],["Quotes for organisations","Equip an office in bulk"],["Need help?","Call or message us"]];
  return <div className="space-y-14">
    <section className="rounded-3xl bg-gradient-to-r from-deep to-brand p-6 text-white sm:p-8 md:p-14"><h1 className="max-w-xl text-3xl font-semibold tracking-tight sm:text-4xl md:text-5xl">{t("Find the right equipment. Connect with the right seller.")}</h1>
      <p className="my-5 max-w-lg text-lg text-blue-100">{t("Computers, office equipment, audio-visual technology and more.")}</p>
      <Link href="/marketplace" className="inline-block rounded-lg bg-white px-5 py-3 font-medium text-brand transition hover:bg-soft">{t("Explore marketplace")}</Link></section>
    <ul className="grid gap-4 rounded-2xl border border-line p-5 sm:grid-cols-2 lg:grid-cols-4">{trust.map(([a, b]) => <li key={a}><p className="font-semibold">{t(a)}</p><p className="text-sm text-muted">{t(b)}</p></li>)}</ul>
    <section><h2 className="mb-4 text-2xl font-semibold">{t("Categories")}</h2><ul className="grid grid-cols-2 gap-3 md:grid-cols-5">{cats.map(c => <li key={c.id}>
      <Link href={`/marketplace?category=${c.slug}`} className="block h-full rounded-2xl bg-soft p-5 transition hover:-translate-y-0.5 hover:bg-white hover:shadow-md"><span className="grid size-10 place-items-center rounded-full bg-brand text-lg font-semibold text-white">{c.name[0]}</span><p className="mt-3 font-medium">{c.name}</p><p className="text-sm text-muted">{c.description}</p></Link></li>)}</ul></section>
    {recent.length > 0 && <section><div className="mb-3 flex justify-between"><h2 className="text-2xl font-semibold">{t("Recently added")}</h2><Link href="/marketplace" className="text-brand">{t("See all")}</Link></div><Row items={recent} /></section>}
    {rows.filter(r => r.items.length).map(({ c, items }) => <section key={c.id}><div className="mb-3 flex justify-between"><h2 className="text-2xl font-semibold">{c.name}</h2><Link href={`/marketplace?category=${c.slug}`} className="text-brand">{t("See all")}</Link></div><Row items={items} /></section>)}
    {brands.length > 0 && <section><h2 className="mb-3 text-2xl font-semibold">{t("Brands")}</h2><ul className="flex flex-wrap gap-3">{brands.map(b => <li key={b.brand}><Link href={`/marketplace?q=${encodeURIComponent(b.brand!)}`} className="block rounded-full border border-line px-5 py-2 hover:border-brand hover:text-brand">{b.brand}</Link></li>)}</ul></section>}
  </div>;
}
