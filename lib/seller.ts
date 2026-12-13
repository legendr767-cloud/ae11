import { redirect } from "next/navigation";
import { db } from "./db";
import { requireUser } from "./auth";
/** Server-side gate: admins act as AE11; sellers only when vendor mode is on and they are approved. */
export async function requireSeller() {
  const user = await requireUser();
  if (user.isAdmin) return { user, seller: await db.seller.findFirstOrThrow({ where: { isHouse: true } }), admin: true };
  const cfg = await db.platformSettings.findUnique({ where: { id: 1 } });
  const seller = cfg?.isMultiVendorEnabled ? await db.seller.findFirst({ where: { userId: user.id, status: "APPROVED", approved: true } }) : null;
  if (!seller) redirect("/account");
  return { user, seller, admin: false };
}
export const ownerWhere = (a: { seller: { id: string }; admin: boolean }, id: string) => (a.admin ? { id, deletedAt: null } : { id, sellerId: a.seller.id, deletedAt: null });
