import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { saveSettings, addCategory } from "@/lib/more-actions";
import { toggleVendorMode } from "@/lib/seller-actions";
export default async function Settings() {
  await requireAdmin();
  const s = await db.platformSettings.findUnique({ where: { id: 1 } });
  return <div className="mx-auto max-w-xl space-y-8"><h1 className="text-3xl font-semibold">Settings</h1>
    <form action={saveSettings} className="space-y-3">
      <input name="contactEmail" type="email" aria-label="Public email" placeholder="Public email" defaultValue={s?.contactEmail} className="field" />
      <input name="contactPhone" aria-label="Public phone" placeholder="Public phone" defaultValue={s?.contactPhone} className="field" />
      <input name="whatsapp" aria-label="WhatsApp number" placeholder="WhatsApp number with country code" defaultValue={s?.whatsapp} className="field" />
      <button className="btn">Save contact details</button></form>
    <form action={toggleVendorMode.bind(null, !s?.isMultiVendorEnabled)} className="space-y-2"><h2 className="text-xl font-semibold">Vendor mode</h2>
      <p>{s?.isMultiVendorEnabled ? "ON: approved sellers can list products." : "OFF: only AE11 sells on the site."}</p><button className="btn">{s?.isMultiVendorEnabled ? "Turn off" : "Turn on"}</button></form>
    <form action={addCategory} className="space-y-3"><h2 className="text-xl font-semibold">Add a category</h2>
      <input name="name" aria-label="Name" placeholder="Name" required className="field" /><input name="description" aria-label="Description" placeholder="Short description" className="field" /><button className="btn">Add category</button></form></div>;
}
