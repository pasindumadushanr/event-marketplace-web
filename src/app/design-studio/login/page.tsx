"use client";
import CustomerStudio from "@/components/auth/customer-studio";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { studioRequest, studioRoles } from "../session";
import { PasswordInput } from "@/components/auth/password-input";
export default function StudioLogin() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [userId, setUserId] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      sessionStorage.removeItem("designStudioToken");
      const value = await studioRequest(
        userId ? "/auth/verify-admin-login" : "/auth/login",
        {
          method: "POST",
          body: JSON.stringify(userId ? { userId, otp } : { email, password }),
        },
      );
      if (value.requiresOtp) {
        setUserId(value.userId);
        setPassword("");
        return;
      }
      if (!studioRoles.includes(value.user?.roleName))
        throw new Error("This account does not have Design Studio access.");

      if (!value.accessToken) throw new Error("Please sign in again.");
      sessionStorage.setItem("designStudioToken",value.accessToken);
      try {await studioRequest("/design-studio/session");}
      catch(error){sessionStorage.removeItem("designStudioToken");throw error;}
      router.replace("/design-studio");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not sign in");
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="min-h-screen studio-login flex items-center justify-center p-5">
      <section className="w-full max-w-md rounded-3xl bg-[#fbf8ef] p-7 sm:p-10 shadow-xl">
        <p className="text-xs uppercase tracking-widest text-amber-800">
          Nakathata.lk · For your creative team
        </p>
        <h1 className="mt-4 text-4xl font-serif text-[#422b20]">
          Design Studio
        </h1>
        <p className="mt-3 text-sm text-stone-600">
          Personalised seating charts · Team sign in
        </p>
        {!userId && <CustomerStudio studio="design" />}
        <h2 className="mt-6 text-sm font-semibold text-stone-700">Staff password sign-in</h2>
        <form className="mt-7 space-y-5" onSubmit={submit}>
          {userId ? (
            <label className="block text-sm">
              Email verification code
              <input
                className="mt-2 w-full rounded-xl border p-3"
                aria-label="Email verification code"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                inputMode="numeric"
                pattern="[0-9]{6}"
                autoComplete="one-time-code"
                required
              />
              <span className="mt-2 block text-xs text-stone-500">
                Enter the six-digit code sent to your staff email.
              </span>
            </label>
          ) : (
            <>
              <label className="block text-sm">
                Staff email
                <input
                  className="mt-2 w-full rounded-xl border p-3"
                  type="email"
                  autoComplete="username"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </label>
              <div>
                <label className="block text-sm" htmlFor="password">
                  Password
                </label>
                <PasswordInput
                  id="password"
                  className="mt-2 h-12 w-full rounded-xl border p-3"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </>
          )}
          {error && (
            <p role="alert" className="text-sm text-red-800">
              {error}
            </p>
          )}
          <button
            disabled={busy}
            className="min-h-12 w-full rounded-xl bg-[#793749] px-5 font-semibold text-white disabled:opacity-50"
          >
            {busy
              ? "Checking…"
              : userId
                ? "Verify & open studio"
                : "Sign in to studio"}
          </button>
        </form>
        <p className="mt-6 text-xs text-stone-500">
          Access is restricted to approved team members.
        </p>
        {process.env.NODE_ENV === "development" && (
          <Link className="block mt-5 underline" href="/design-studio/demo">
            Try the local sample studio →
          </Link>
        )}
      </section>
    </main>
  );
}
