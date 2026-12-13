import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { changePassword } from "@/lib/account-actions";
import { logout } from "@/lib/actions";
import { db } from "@/lib/db";
import { tr } from "@/lib/i18n";
export const metadata = { title: "My account" };
export default async function Account({ searchParams }: { searchParams: Promise<{error?:string;ok?:string}> }) {
  const [t, user, { error, ok }] = await Promise.all([tr(), requireUser(), searchParams]);
  const seller = await db.seller.findUnique({ where: { userId: user.id } });
  const input = (name: string, label: string) => <input name={name} type="password" aria-label={t(label)} placeholder={t(label)} required className="field" />;
  return <div className="mx-auto max-w-sm space-y-6"><h1 className="text-2xl font-semibold">{t("My account")}</h1><p>{user.email}</p>
    {user.isAdmin && <Link href="/admin" className="btn">{t("Admin dashboard")}</Link>}
    {seller && <p>Seller status: {seller.status.toLowerCase()}. {seller.status === "APPROVED" && <Link href="/seller" className="text-brand">Open seller dashboard</Link>}</p>}
    <form action={changePassword} className="space-y-3"><h2 className="text-lg font-semibold">{t("Change password")}</h2>
      {ok && <p role="status" className="rounded-lg bg-soft p-3">Password changed.</p>}
      {error && <p role="alert" className="rounded-lg bg-soft p-3">{error === "2" ? "Current password is wrong." : "New passwords must match and have 10 or more characters."}</p>}
      {input("current","Current password")}{input("next","New password (10+ characters)")}{input("confirm","Repeat new password")}<button className="btn">{t("Save password")}</button></form>
    <form action={logout}><button className="text-brand">{t("Sign out")}</button></form></div>;
}
