import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { db, conditions, availability } from "@/lib/db";
import { saveListing, removeImage, removeListing } from "@/lib/actions";
export default async function Edit({ params, searchParams }: { params: Promise<{id:string}>; searchParams: Promise<{error?:string}> }) {
  await requireAdmin();
  const { id } = await params; const { error } = await searchParams;
  const l = id === "new" ? null : await db.listing.findFirst({ where: { id, deletedAt: null }, include: { images: { orderBy: { position: "asc" } } } });
  if (id !== "new" && !l) notFound();
  const cats = await db.category.findMany();
  const price = l ? (l.currency === "XOF" ? String(l.priceMinor) : (Number(l.priceMinor) / 100).toFixed(2)) : "";
  const select = (name: string, value: string | undefined, opts: [string,string][]) =>
    <select name={name} aria-label={name} defaultValue={value} className="field">{opts.map(([v,t]) => <option key={v} value={v}>{t}</option>)}</select>;
  return <div className="mx-auto max-w-2xl space-y-4"><h1 className="text-2xl font-semibold">{l ? "Edit listing" : "Add listing"}</h1>
    {error && <p role="alert" className="rounded-lg bg-soft p-3">{error}</p>}
    <form action={saveListing.bind(null, id)} className="space-y-3">
      <input name="title" aria-label="Title" placeholder="Title" required defaultValue={l?.title} className="field" />
      <textarea name="description" aria-label="Description" placeholder="Description" required rows={5} defaultValue={l?.description} className="field" />
      <div className="grid grid-cols-2 gap-3">
        <input name="price" aria-label="Price" placeholder="Price" inputMode="decimal" required defaultValue={price} className="field" />
        {select("currency", l?.currency, [["NGN","NGN"],["XOF","XOF"],["USD","USD"]])}
        {select("categoryId", l?.categoryId, cats.map(c => [c.id,c.name]))}
        {select("condition", l?.condition, Object.entries(conditions))}
        {select("availability", l?.availability, Object.entries(availability))}
        <input name="brand" aria-label="Brand" placeholder="Brand" defaultValue={l?.brand ?? ""} className="field" />
      </div>
      <input name="location" aria-label="Location" placeholder="Location" defaultValue={l?.location ?? ""} className="field" />
      <textarea name="specs" aria-label="Specifications" placeholder="One per line, for example RAM: 16 GB" rows={4} defaultValue={Object.entries((l?.specs ?? {}) as Record<string,string>).map(([k,v]) => `${k}: ${v}`).join("\n")} className="field" />
      <label className="block">Add photos (3.5 MB total per save)<input type="file" name="photos" multiple accept="image/jpeg,image/png,image/webp" className="field" /></label>
      <label className="flex gap-2"><input type="checkbox" name="active" defaultChecked={l?.active} />Publish on the marketplace</label>
      <button className="btn">Save listing</button></form>
    {l && <><div className="flex flex-wrap gap-3">{l.images.map(i => <form key={i.id} action={removeImage.bind(null, i.id, l.id)}><img src={i.url} alt="" className="size-28 rounded-lg object-cover" /><button className="text-sm text-brand">Remove photo</button></form>)}</div>
      <details><summary className="cursor-pointer">Delete listing</summary><form action={removeListing.bind(null, l.id)}><button className="mt-2 text-red-700">Confirm delete</button></form></details></>}
  </div>;
}
