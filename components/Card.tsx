import Link from "next/link";
import { conditions, money } from "@/lib/db";
type P = { slug:string; title:string; priceMinor:bigint; currency:string; condition:keyof typeof conditions; location:string|null; images:{url:string}[] };
function Item({ l }: { l: P }) {
  return <Link href={`/listing/${l.slug}`} className="group block">
    <div className="aspect-[4/3] overflow-hidden rounded-xl bg-soft">
      {l.images[0] ? <img src={l.images[0].url} alt={l.title} loading="lazy" className="size-full object-cover transition duration-300 group-hover:scale-105" />
        : <div className="grid size-full place-items-center text-sm text-muted">Photo not available</div>}
    </div>
    <p className="mt-3 text-lg font-semibold">{money(l.priceMinor, l.currency)}</p>
    <h3 className="line-clamp-2 group-hover:text-brand">{l.title}</h3>
    <p className="text-sm text-muted">{conditions[l.condition]}{l.location && `, ${l.location}`}</p></Link>;
}
export function Grid({ items }: { items: P[] }) {
  if (!items.length) return <p className="rounded-xl bg-soft p-10 text-center text-muted">No listings here yet. Try another search or check back soon.</p>;
  return <ul className="grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4">{items.map(l => <li key={l.slug}><Item l={l} /></li>)}</ul>;
}
export function Row({ items }: { items: P[] }) {
  return <ul className="flex snap-x gap-4 overflow-x-auto pb-3">{items.map(l => <li key={l.slug} className="w-44 shrink-0 snap-start sm:w-56"><Item l={l} /></li>)}</ul>;
}
