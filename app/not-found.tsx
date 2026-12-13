import Link from "next/link";
export default function NotFound() {
  return <div className="py-16 text-center"><h1 className="text-3xl font-semibold">We couldn’t find that page</h1><p className="my-4 text-muted">It may have been removed or the link is wrong.</p><Link href="/marketplace" className="btn">Browse the marketplace</Link></div>;
}
