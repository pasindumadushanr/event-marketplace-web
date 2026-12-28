"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { isAxiosError } from "axios";
import { useAuth } from "@/lib/auth-context";
import api from "@/lib/api";

export default function CustomerStudio({
  studio,
}: {
  studio: "design" | "invitation";
}) {
  const { user } = useAuth();
  const router = useRouter();
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const customer = user?.roleName === "CUSTOMER";
  async function submit(verify: boolean) {
    setBusy(true);
    setError("");
    try {
      if (!customer) {
        sessionStorage.setItem("studioReturn", studio);
        router.push("/login");
        return;
      }
      if (!verify) {
        await api.post("/auth/studio/request", { studio });
        setSent(true);
        setOtp("");
        return;
      }
      const { data } = await api.post("/auth/studio/verify", { studio, otp });
      if (!data.accessToken) throw new Error();
      sessionStorage.setItem(studio + "StudioToken", data.accessToken);
      router.replace("/" + studio + "-studio");
    } catch (err) {
      const msg = isAxiosError(err) ? err.response?.data?.message : null;
      setError(
        typeof msg === "string"
          ? msg
          : "Please sign in again or request a new code.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <form
      className="mt-6 rounded-xl border border-[#dfc8a9] bg-white/80 p-4 text-sm text-stone-800"
      onSubmit={(e) => {
        e.preventDefault();
        void submit(sent);
      }}
    >
      <strong>Customer with Studio access</strong>
      <p className="mt-1 break-words text-xs">
        {customer
          ? user?.email
          : "Use your normal account, including Google, then verify your email."}
      </p>
      {sent && (
        <label className="mt-3 block">
          Email code · valid for 10 minutes
          <input
            className="mt-1 w-full rounded-lg border p-3"
            autoComplete="one-time-code"
            inputMode="numeric"
            pattern="[0-9]{6}"
            required
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
          />
        </label>
      )}
      {error && (
        <p className="mt-2 text-red-800" role="alert">
          {error}
        </p>
      )}
      <button
        disabled={busy}
        className="mt-3 w-full rounded-lg bg-[#793749] p-3 font-semibold text-white disabled:opacity-60"
      >
        {busy
          ? "Please wait…"
          : sent
            ? "Verify & open studio"
            : customer
              ? "Email me a code"
              : "Customer sign-in"}
      </button>
      {sent && (
        <button
          type="button"
          disabled={busy}
          className="mt-2 underline"
          onClick={() => submit(false)}
        >
          Send a new code
        </button>
      )}
    </form>
  );
}
