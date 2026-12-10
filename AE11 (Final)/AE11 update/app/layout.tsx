import "./globals.css";
import Link from "next/link";
import { Inter } from "next/font/google";
const inter = Inter({ subsets: ["latin"] });
export const dynamic = "force-dynamic";
export const metadata = { title: { default: "AE11: technology and office equipment", template: "%s | AE11" }, description: "Discover computers, office equipment and audio-visual technology through AE11." };
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body className={`${inter.className} text-ink`}>
    <header className="border-b border-line"><nav className="mx-auto flex max-w-6xl flex-wrap items-center gap-4 p-4">
      <Link href="/"><img src="/logo.jpg" alt="AE11 home" className="h-11 rounded-md" /></Link>
      <form action="/marketplace" className="order-last w-full sm:order-none sm:w-auto sm:flex-1"><input name="q" aria-label="Search equipment" placeholder="Search equipment" className="field" /></form>
      <Link href="/marketplace" className="ml-auto">Marketplace</Link><Link href="/favourites">Favourites</Link><Link href="/corporate-procurement">Request a quote</Link><Link href="/about">About</Link><Link href="/contact">Contact</Link>
    </nav></header>
    <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
    <footer className="bg-slate-logo p-8 text-center text-sm text-white">© {new Date().getFullYear()} AE11</footer>
  </body></html>;
}
