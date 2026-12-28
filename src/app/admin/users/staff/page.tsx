"use client";

import { useEffect, useState } from "react";
import { isAxiosError } from "axios";
import { ShieldCheck, Palette, Mail } from "lucide-react";
import api from "@/lib/api";

type Grant = { email: string; design: boolean; invitation: boolean };
const path = "/admin/studio-staff";
const blank: Grant = { email: "", design: false, invitation: false };
const studios = [
  {
    key: "design",
    title: "Design Studio",
    detail: "View and edit all projects and guest lists.",
    Icon: Palette,
  },
  {
    key: "invitation",
    title: "Invitation Studio",
    detail: "Manage all invitations, publishing and studio settings.",
    Icon: Mail,
  },
] as const;

export default function StaffManagement() {
  const [rows, setRows] = useState<Grant[]>([]);
  const [draft, setDraft] = useState(blank);
  const [busy, setBusy] = useState(true);
  const [ready, setReady] = useState(false);
  const [message, setMessage] = useState("");
  const [editing, setEditing] = useState(false);
  useEffect(() => {
    let active = true;
    api
      .get<Grant[]>(path)
      .then(({ data }) => {
        if (active) {
          setRows(data);
          setReady(true);
        }
      })
      .catch(() => {
        if (active)
          setMessage(
            "Cannot load staff. Check your Studio administrator permissions and reload.",
          );
      })
      .finally(() => {
        if (active) setBusy(false);
      });
    return () => {
      active = false;
    };
  }, []);
  function select(row: Grant) {
    setDraft(row);
    setEditing(true);
    setMessage("");
  }
  async function save(e: React.FormEvent) {
    e.preventDefault();
    const email = draft.email.trim().toLowerCase();
    const existing = rows.find((r) => r.email === email);
    if (existing && !editing) {
      select(existing);
      setMessage("Existing permissions loaded. Review them before saving.");
      return;
    }
    const names = studios.filter((s) => draft[s.key]).map((s) => s.title);
    if (
      !window.confirm(
        names.length
          ? "Set access for " +
              email +
              " to " +
              names.join(" and ") +
              " only? They can edit all content in the selected studios."
          : "Remove both Studio permissions for " + email + "?",
      )
    )
      return;
    setBusy(true);
    setMessage("");
    try {
      const { data } = await api.post<Grant>(path, { ...draft, email });
      setRows((old) => [
        ...(names.length ? [data] : []),
        ...old.filter((r) => r.email !== email),
      ]);
      setDraft(blank);
      setEditing(false);
      setMessage(
        (names.length
          ? "Permissions saved for "
          : "Studio access removed for ") + email,
      );
    } catch (error) {
      const msg = isAxiosError(error) ? error.response?.data?.message : null;
      setMessage(
        typeof msg === "string"
          ? msg
          : "Could not save permissions. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="mx-auto max-w-4xl space-y-6 text-[#432c22]">
      <header>
        <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#87571e]">
          <ShieldCheck size={17} /> Studio access
        </p>
        <h1 className="font-serif text-4xl">Staff Management</h1>
        <p className="mt-2 text-sm">
          Keep customer and Google sign-in. Each Studio requires a separate
          email code. No admin or vendor rights are granted.
        </p>
      </header>
      <form
        onSubmit={save}
        className="rounded-2xl border border-[#e8d4b8] bg-white p-5 shadow-sm sm:p-7"
      >
        <fieldset disabled={busy || !ready} className="space-y-5">
          <label className="block text-sm font-semibold">
            Verified customer email
            <input
              className="mt-2 block w-full rounded-xl border border-[#dfc8a9] px-4 py-3 font-normal read-only:bg-stone-100"
              type="email"
              placeholder="name@example.com"
              required
              readOnly={editing}
              value={draft.email}
              onChange={(e) => setDraft({ ...draft, email: e.target.value })}
            />
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            {studios.map(({ key, title, detail, Icon }) => (
              <label
                key={key}
                className={
                  "flex cursor-pointer items-start gap-3 rounded-xl border p-4 " +
                  (draft[key]
                    ? "border-[#80394f] bg-[#fff5f6]"
                    : "border-[#ebddca]")
                }
              >
                <Icon size={21} className="shrink-0 text-[#996829]" />
                <span className="flex-1">
                  <strong>{title}</strong>
                  <span className="mt-1 block text-sm">{detail}</span>
                </span>
                <input
                  type="checkbox"
                  className="size-5 accent-[#80394f]"
                  checked={draft[key]}
                  onChange={(e) =>
                    setDraft({ ...draft, [key]: e.target.checked })
                  }
                />
              </label>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <button
              disabled={!editing && !draft.design && !draft.invitation}
              className="rounded-xl bg-[#80394f] px-5 py-3 font-semibold text-white disabled:opacity-50"
            >
              {draft.design || draft.invitation || !editing
                ? "Save permissions"
                : "Remove all access"}
            </button>
            {editing && (
              <button
                type="button"
                onClick={() => {
                  setEditing(false);
                  setDraft(blank);
                  setMessage("");
                }}
              >
                Cancel
              </button>
            )}
          </div>
        </fieldset>
        <p role="status" className="mt-3 text-sm">
          {busy ? "Working…" : message}
        </p>
      </form>
      <section>
        <h2 className="mb-3 font-serif text-2xl">
          Customers with Studio access ({rows.length})
        </h2>
        {ready && !rows.length && <p>No customer permissions yet.</p>}
        {rows.map((row) => (
          <div
            className="mb-2 flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-white p-4"
            key={row.email}
          >
            <div className="min-w-0 break-all">
              <b>{row.email}</b>
              <p className="text-sm text-[#87571e]">
                {studios
                  .filter((s) => row[s.key])
                  .map((s) => s.title)
                  .join(" · ")}
              </p>
            </div>
            <button
              type="button"
              className="font-semibold text-[#80394f]"
              disabled={busy}
              onClick={() => {
                select(row);
                window.scrollTo(0, 0);
              }}
            >
              Edit access
            </button>
          </div>
        ))}
      </section>
    </main>
  );
}
