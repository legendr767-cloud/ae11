import Link from "next/link";
import { db, publicWhere } from "@/lib/db";
import { Grid } from "@/components/Card";
export default async function Home() {
  const [categories, recent] = await Promise.all([db.category.findMany({ orderBy: { name: "asc" } }),
    db.listing.findMany({ where: await publicWhere(), orderBy: { createdAt: "desc" }, take: 8, include: { images: { orderBy: { position: "asc" }, take: 1 } } })]);
  return <div className="space-y-16">
    <section className="grid items-center gap-8 rounded-3xl bg-slate-logo p-8 text-white md:grid-cols-2 md:p-14">
      <div><h1 className="text-4xl font-semibold tracking-tight md:text-5xl">Find the right equipment. Connect with the right seller.</h1>
        <p className="my-6 text-lg text-slate-300">Discover computers, office equipment, audio-visual technology and more through AE11.</p>
        <Link href="/marketplace" className="btn">Explore marketplace</Link></div>
      <img src="/logo.jpg" alt="" className="w-full" />
    </section>
    <section><h2 className="mb-4 text-2xl font-semibold">Categories</h2>
      <ul className="divide-y divide-line border-y border-line">{categories.map(c => <li key={c.id}>
        <Link href={`/marketplace?category=${c.slug}`} className="flex flex-col justify-between py-4 hover:text-brand sm:flex-row"><span className="text-xl font-medium">{c.name}</span><span className="text-muted">{c.description}</span></Link></li>)}</ul></section>
    <section><h2 className="mb-4 text-2xl font-semibold">Recently added</h2><Grid items={recent} /></section>
  </div>;
}
