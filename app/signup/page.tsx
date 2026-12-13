import Link from "next/link";
import { signup } from "@/lib/account-actions";
import { tr } from "@/lib/i18n";
export const metadata = { title: "Create account" };
export default async function Signup({ searchParams }: { searchParams: Promise<{error?:string}> }) {
  const [t, { error }] = await Promise.all([tr(), searchParams]);
  return <form action={signup} className="mx-auto max-w-sm space-y-4"><h1 className="text-2xl font-semibold">{t("Create account")}</h1>
    {error && <p role="alert" className="rounded-lg bg-soft p-3">{error === "2" ? "That email is already registered." : "Enter a valid email and a password of 10 or more characters."}</p>}
    <input name="email" type="email" aria-label={t("Email")} placeholder={t("Email")} required className="field" />
    <input name="password" type="password" minLength={10} aria-label={t("Password")} placeholder={t("New password (10+ characters)")} required className="field" />
    <button className="btn w-full">{t("Create account")}</button><p className="text-sm">{t("Already registered?")} <Link href="/login" className="text-brand">{t("Sign in")}</Link></p></form>;
}
