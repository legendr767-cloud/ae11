import { requestQuote } from "@/lib/more-actions";
export const metadata = { title: "Request a quote" };
export default async function Page({ searchParams }: { searchParams: Promise<{ref?:string;error?:string}> }) {
  const { ref, error } = await searchParams;
  const input = (name: string, label: string, type = "text") => <input name={name} type={type} aria-label={label} placeholder={label} required className="field" />;
  return <div className="mx-auto max-w-xl space-y-4"><h1 className="text-3xl font-semibold">Equipping an office, institution or organization?</h1>
    <p className="text-muted">Tell us what you need and AE11 will help you with a quotation.</p>
    {ref && <p role="status" className="rounded-lg bg-soft p-3">Request received. Keep your reference: {ref}</p>}
    {error && <p role="alert" className="rounded-lg bg-soft p-3">Request not sent. Check each field, or try again later.</p>}
    <form action={requestQuote} className="space-y-3">{input("company","Organization name")}{input("contact","Contact person")}{input("email","Email","email")}{input("phone","Phone","tel")}
      <textarea name="products" aria-label="Products and quantities" placeholder="Products and quantities, one per line" required rows={5} className="field" />
      {input("location","Delivery location")}
      <textarea name="notes" aria-label="Additional requirements" placeholder="Additional requirements (optional)" rows={3} className="field" />
      <button className="btn">Request a quote</button></form></div>;
}
