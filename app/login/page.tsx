import Link from "next/link";
import { login } from "@/lib/actions";
import { tr } from "@/lib/i18n";
export const metadata = { title: "Sign in" };
export default async function Login({ searchParams }: { searchParams: Promise<{error?:string}> }) {
  const [t, { error }] = await Promise.all([tr(), searchParams]);
  return <form action={login} className="mx-auto max-w-sm space-y-4"><h1 className="text-2xl font-semibold">{t("Sign in")}</h1>
    {error && <p role="alert" className="rounded-lg bg-soft p-3">Sign in failed. After 5 wrong attempts, wait 15 minutes.</p>}
    <input name="email" type="email" aria-label={t("Email")} placeholder={t("Email")} required className="field" />
    <input name="password" type="password" aria-label={t("Password")} placeholder={t("Password")} required className="field" />
    <button className="btn w-full">{t("Sign in")}</button><p className="text-sm">{t("No account yet?")} <Link href="/signup" className="text-brand">{t("Create account")}</Link></p></form>;
}
