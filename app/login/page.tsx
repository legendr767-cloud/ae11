import { login } from "@/lib/actions";
export const metadata = { title: "Admin sign in", robots: { index: false } };
export default async function Login({ searchParams }: { searchParams: Promise<{error?:string}> }) {
  const { error } = await searchParams;
  return <form action={login} className="mx-auto max-w-sm space-y-4"><h1 className="text-2xl font-semibold">Admin sign in</h1>
    {error && <p role="alert" className="rounded-lg bg-soft p-3">Sign in failed. Check your details. After 5 wrong attempts, wait 15 minutes.</p>}
    <input name="email" type="email" aria-label="Email" placeholder="Email" required className="field" />
    <input name="password" type="password" aria-label="Password" placeholder="Password" required className="field" />
    <button className="btn w-full">Sign in</button></form>;
}
