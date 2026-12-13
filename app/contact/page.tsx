import { C, tel } from "@/lib/site";
export const metadata = { title: "Contact" };
export default function Contact() {
  return <div className="space-y-3 text-lg"><h1 className="text-3xl font-semibold">Contact AE11</h1>
    {C.phones.map(p => <p key={p}><a className="text-brand" href={tel(p)}>{p}</a></p>)}
    <p><a className="text-brand" href={`https://wa.me/${C.wa}`}>Chat on WhatsApp</a></p><p><a className="text-brand" href={`mailto:${C.email}`}>{C.email}</a></p></div>;
}
