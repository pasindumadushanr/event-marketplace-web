"use client";

import { useEffect, useState, type FormEvent } from "react";
import api from "@/lib/api";
import { useAuth } from "@/lib/auth-context";

const groups = [
  ["Hosting, database & code", [
    ["vercel", "Vercel"], ["render", "Render"], ["neon", "Neon"], ["github", "GitHub"],
  ]],
  ["Google services", [
    ["analytics", "Google Analytics"], ["search-console", "Google Search Console"],
    ["google-login", "Google Login (Google Cloud)"], ["recaptcha", "reCAPTCHA"],
  ]],
  ["Domain & media", [
    ["domain", "Domain registrar"], ["cloudflare-dns", "Cloudflare DNS"],
    ["r2", "Cloudflare R2"], ["cloudinary", "Cloudinary"],
  ]],
  ["Social media", [
    ["facebook", "Facebook"], ["whatsapp", "WhatsApp Business"], ["instagram", "Instagram"],
    ["tiktok", "TikTok"], ["youtube", "YouTube"],
  ]],
  ["Business email", [
    ["resend", "Resend (outgoing email)"],
    ["business-inbox", "Receiving inbox for hello@ and support@"],
    ["vendor-applications", "Vendor application notifications inbox"],
  ]],
] as const;

const endpoint = "/admin/cms/service-accounts";
const allowed = new Set<string>(groups.flatMap(([, rows]) => rows.map(([id]) => id)));
type Accounts = Record<string, string>;

export default function ServiceAccountsPage() {
  const { user, isLoading } = useAuth();
  const canManage = user?.roleName === "SUPER_ADMIN";
  const [accounts, setAccounts] = useState<Accounts | null>(null);
  const [retry, setRetry] = useState(0);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [bulk, setBulk] = useState("");

  useEffect(() => {
    if (!canManage) return;
    const controller = new AbortController();
    api.get<Accounts>(endpoint, { signal: controller.signal })
      .then(({ data }) => { if (!controller.signal.aborted) setAccounts(data); })
      .catch(() => {
        if (!controller.signal.aborted) setError("Could not load the account list.");
      });
    return () => controller.abort();
  }, [canManage, retry]);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canManage || !accounts || saving) return;
    setSaving(true);
    setMessage("");
    setError("");
    try {
      const { data } = await api.post<Accounts>(endpoint, accounts);
      setAccounts(data);
      setMessage("Service account list saved.");
    } catch {
      setError("Could not save. Check the email addresses and try again.");
    } finally {
      setSaving(false);
    }
  }

  function importList() {
    setError("");
    setMessage("");
    try {
      const pairs = bulk.trim().split(/\r?\n/).filter((line) => line.trim());
      const next: Accounts = {};
      if (!pairs.length) throw new Error();
      for (const line of pairs) {
        const [id, email, extra] = line.split("=").map((part) => part.trim());
        if (!allowed.has(id) || !email || extra !== undefined || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error();
        next[id] = email;
      }
      setAccounts((previous) => ({ ...previous, ...next }));
      setBulk("");
      setMessage("List loaded into the form. Select Save service accounts to keep it.");
    } catch {
      setError("Use one valid service-id=email line per service.");
    }
  }

  if (isLoading) return <p>Loading…</p>;
  if (!canManage) return <p role="alert">Only super admins can view service accounts.</p>;

  return (
    <section className="mx-auto max-w-5xl space-y-5">
      <header>
        <h1 className="text-2xl font-semibold">Service Accounts</h1>
        <p className="mt-2 text-sm text-slate-600">
          Private record of login and inbox addresses. Edits here do not change any service configuration.
          Do not enter passwords, API keys or recovery codes.
        </p>
      </header>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <p role="status" className="text-sm text-emerald-800">{message}</p>
      {accounts === null ? (
        error ? <button type="button" className="underline" onClick={() => { setError(""); setRetry(retry + 1); }}>Retry</button>
          : <p>Loading service accounts…</p>
      ) : (
        <>
          <details className="rounded-xl border bg-white p-4">
            <summary className="cursor-pointer font-medium">Paste an existing list</summary>
            <label className="mt-3 block text-sm" htmlFor="service-account-import">One entry per line: service-id=email</label>
            <textarea id="service-account-import" value={bulk} onChange={(event) => setBulk(event.target.value)} rows={5} maxLength={6000} className="mt-2 w-full rounded-lg border p-2 font-mono text-sm" />
            <button type="button" disabled={saving} onClick={importList} className="mt-2 rounded border px-3 py-2 text-sm">Load into form</button>
          </details>
          <form onSubmit={save} className="space-y-4">
            {groups.map(([heading, rows]) => (
              <fieldset key={heading} disabled={saving} className="grid gap-4 rounded-xl border bg-white p-4 sm:grid-cols-2">
                <legend className="px-2 font-semibold">{heading}</legend>
                {rows.map(([id, label]) => (
                  <label key={id} className="min-w-0 text-sm font-medium">
                    {label}
                    <input type="email" autoComplete="off" maxLength={254} value={accounts[id] ?? ""}
                      onChange={(event) => setAccounts({ ...accounts, [id]: event.target.value })}
                      className="mt-1 block w-full rounded-lg border px-3 py-2 font-normal" />
                  </label>
                ))}
              </fieldset>
            ))}
            <button type="submit" disabled={saving} className="rounded-lg bg-[#173c34] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60">
              {saving ? "Saving…" : "Save service accounts"}
            </button>
          </form>
        </>
      )}
    </section>
  );
}
