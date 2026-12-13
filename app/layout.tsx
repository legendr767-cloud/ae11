import "./globals.css";
import Link from "next/link";
import { Inter } from "next/font/google";
import { db } from "@/lib/db";
import { getUser } from "@/lib/auth";
import { getLang, tr } from "@/lib/i18n";
import { setLang } from "@/lib/account-actions";
import { C, tel } from "@/lib/site";
const inter = Inter({ subsets: ["latin"] });
export const dynamic = "force-dynamic";
export const metadata = { title: { default: "AE11: technology and office equipment", template: "%s | AE11" }, description: "Discover computers, office equipment and audio-visual technology through AE11." };
export default async function Layout({ children }: { children: React.ReactNode }) {
  const [t, lang, user, cats, cfg] = await Promise.all([tr(), getLang(), getUser(), db.category.findMany({ orderBy: { name: "asc" } }), db.platformSettings.findUnique({ where: { id: 1 } })]);
  const search = (cls: string) => <form action="/marketplace" className={cls}><input name="q" aria-label={t("Search equipment")} placeholder={t("Search equipment")} className="field" /></form>;
  const links = <>
    <Link href="/favourites">{t("Favourites")}</Link><Link href="/corporate-procurement">{t("Request a quote")}</Link>
    {cfg?.isMultiVendorEnabled && <Link href="/sell">{t("Sell on AE11")}</Link>}
    {user ? <Link href="/account" className="font-medium text-brand">{t("My account")}</Link> : <Link href="/login" className="font-medium text-brand">{t("Sign in")}</Link>}</>;
  return <html lang={lang}><body className={`${inter.className} text-ink`}>
    <header className="sticky top-0 z-30 bg-white shadow-sm">
      <div className="bg-ink text-xs text-white"><div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-2">
        <p className="hidden sm:block">{C.phones.map(p => <a key={p} href={tel(p)} className="mr-4">{p}</a>)}</p>
        <a href={tel(C.phones[0])} className="sm:hidden">{C.phones[0]}</a>
        <form action={setLang.bind(null, lang === "fr" ? "en" : "fr")}><button className="px-2 py-1">{lang === "fr" ? "English" : "Français"}</button></form></div></div>
      <nav className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
        <Link href="/"><img src="/logo.png" alt="AE11 home" className="h-9 w-auto sm:h-10" /></Link>
        {search("hidden flex-1 sm:block")}
        <div className="ml-auto hidden items-center gap-5 sm:flex">{links}</div>
        <details className="relative ml-auto sm:hidden"><summary className="cursor-pointer list-none rounded-lg border border-line px-4 py-2">Menu</summary>
          <div className="absolute right-0 mt-2 flex w-60 flex-col gap-1 rounded-xl border border-line bg-white p-3 shadow-lg [&_a]:block [&_a]:rounded-lg [&_a]:px-3 [&_a]:py-2.5">{links}<Link href="/contact">{t("Contact")}</Link><Link href="/about">{t("About")}</Link></div></details>
      </nav>
      {search("px-4 pb-3 sm:hidden")}
      <div className="border-t border-line"><ul className="mx-auto flex max-w-6xl gap-5 overflow-x-auto whitespace-nowrap px-4 py-2.5 text-sm">
        <li><Link href="/marketplace" className="font-medium">{t("Marketplace")}</Link></li>
        {cats.map(c => <li key={c.id}><Link href={`/marketplace?category=${c.slug}`} className="hover:text-brand">{c.name}</Link></li>)}</ul></div>
    </header>
    <main className="mx-auto max-w-6xl px-4 py-6 sm:py-8">{children}</main>
    <footer className="mt-16 bg-ink text-sm text-slate-300"><div className="mx-auto grid max-w-6xl grid-cols-2 gap-8 px-4 py-12 sm:grid-cols-4">
      <div className="col-span-2 sm:col-span-1"><p className="text-2xl font-semibold text-white">AE11</p><p className="mt-2">One stop shop for all your office equipment needs.</p></div>
      <div><p className="mb-2 font-medium text-white">{t("Shop")}</p><ul className="space-y-2"><li><Link href="/marketplace">{t("Marketplace")}</Link></li>{cats.map(c => <li key={c.id}><Link href={`/marketplace?category=${c.slug}`}>{c.name}</Link></li>)}</ul></div>
      <div><p className="mb-2 font-medium text-white">{t("Company")}</p><ul className="space-y-2"><li><Link href="/about">{t("About")}</Link></li><li><Link href="/corporate-procurement">{t("Request a quote")}</Link></li><li><Link href="/contact">{t("Contact")}</Link></li></ul></div>
      <div className="col-span-2 sm:col-span-1"><p className="mb-2 font-medium text-white">{t("Need help?")}</p><ul className="space-y-2">{C.phones.map(p => <li key={p}><a href={tel(p)}>{p}</a></li>)}<li><a href={`https://wa.me/${C.wa}`}>WhatsApp</a></li><li><a href={`mailto:${C.email}`} className="break-all">{C.email}</a></li></ul></div></div>
      <p className="border-t border-slate-700 py-4 text-center">© {new Date().getFullYear()} AE11</p></footer>
  </body></html>;
}
