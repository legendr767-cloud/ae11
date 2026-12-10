import Link from "next/link";
import { Condition, Currency, Prisma } from "@prisma/client";
import { db, publicWhere, conditions } from "@/lib/db";
import { Grid } from "@/components/Card";
export const metadata = { title: "Marketplace" };
export default async function Market({ searchParams }: { searchParams: Promise<Record<string,string|undefined>> }) {
  const p = await searchParams;
  const page = Math.min(1000, Math.max(1, Math.floor(Number(p.page)) || 1));
  const cur = p.currency && p.currency in Currency ? (p.currency as Currency) : undefined;
  const priceSort = p.sort === "low" || p.sort === "high";
  const priced = priceSort || !!p.min || !!p.max;
  const currency = cur ?? (priced ? "NGN" : undefined); // never compare prices across currencies
  const minor = (v?: string) => v && /^\d{1,12}$/.test(v) ? BigInt(v) * (currency === "XOF" ? 1n : 100n) : undefined;
  const where: Prisma.ListingWhereInput = { ...(await publicWhere()), currency,
    title: p.q ? { contains: p.q, mode: "insensitive" } : undefined,
    category: p.category ? { slug: p.category } : undefined,
    condition: p.condition && p.condition in Condition ? (p.condition as Condition) : undefined,
    location: p.location ? { contains: p.location, mode: "insensitive" } : undefined,
    priceMinor: { gte: minor(p.min), lte: minor(p.max) } };
  const [items, total, cats] = await Promise.all([
    db.listing.findMany({ where, skip: (page-1)*12, take: 12, include: { images: { orderBy: { position: "asc" }, take: 1 } },
      orderBy: priceSort ? { priceMinor: p.sort === "low" ? "asc" : "desc" } : { createdAt: "desc" } }),
    db.listing.count({ where }), db.category.findMany()]);
  const href = (n: number) => "?" + new URLSearchParams({ ...(p as Record<string,string>), page: String(n) });
  const select = (name: string, label: string, opts: [string,string][]) =>
    <select name={name} aria-label={label} defaultValue={p[name] ?? ""} className="field"><option value="">{label}</option>{opts.map(([v,t]) => <option key={v} value={v}>{t}</option>)}</select>;
  return <><h1 className="mb-4 text-3xl font-semibold">Marketplace</h1>
    <details className="mb-6 rounded-xl border border-line p-4"><summary className="cursor-pointer font-medium">Search and filters</summary>
      <form className="mt-4 grid gap-3 sm:grid-cols-4">
        <input name="q" aria-label="Keyword" placeholder="Keyword" defaultValue={p.q} className="field" />
        {select("category","Any category",cats.map(c => [c.slug,c.name]))}
        {select("condition","Any condition",Object.entries(conditions))}
        <input name="location" aria-label="Location" placeholder="Location" defaultValue={p.location} className="field" />
        {select("currency","Any currency",[["NGN","NGN"],["XOF","XOF"],["USD","USD"]])}
        <input name="min" type="number" aria-label="Minimum price" placeholder="Min price" defaultValue={p.min} className="field" />
        <input name="max" type="number" aria-label="Maximum price" placeholder="Max price" defaultValue={p.max} className="field" />
        {select("sort","Newest",[["low","Price: low to high"],["high","Price: high to low"]])}
        <button className="btn">Show results</button></form></details>
    <p className="mb-4 text-muted">{total} listing{total === 1 ? "" : "s"}</p><Grid items={items} />
    <div className="mt-8 flex justify-between">{page > 1 ? <Link href={href(page-1)}>Previous</Link> : <span />}{page*12 < total && <Link href={href(page+1)}>Next</Link>}</div></>;
}
