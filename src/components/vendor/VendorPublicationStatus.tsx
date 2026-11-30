import Link from "next/link";
import { ArrowRight, Check, ClipboardCheck } from "lucide-react";
import type { setupProgress } from "./setup-progress";

type Props = {
  progress: ReturnType<typeof setupProgress> | null;
  customerView: boolean;
  dirty: boolean;
  busy: boolean;
  error?: string;
  onPreview: () => void;
  onConfirmPreview: () => void;
  onSubmit: () => void;
  onRefresh: () => void;
  onPublish: () => void;
};

const steps = ["Preview", "Send to admin", "Admin approval", "Publish"];
const actionStyle = "inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#183e38] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#25574d] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#183e38] disabled:cursor-not-allowed disabled:opacity-50 sm:w-fit";

export function VendorPublicationStatus({
  progress, customerView, dirty, busy, error, onPreview, onConfirmPreview, onSubmit, onRefresh, onPublish,
}: Props) {
  const required = progress?.blockers.filter((item) => item.href !== "/vendor/preview") ?? [];
  const waiting = !!progress?.waitingForReview;
  const approved = !!progress && !progress.needsReview;
  const stage = waiting ? 2 : approved ? 3 : progress?.canSubmitForReview ? 1 : 0;
  const title = !progress ? "Couldn’t check review status"
    : waiting ? "Waiting for admin approval"
      : dirty ? "Save your edits first"
        : required.length ? "Finish your required details"
          : progress.canPublish ? "Approved — publish your page"
            : progress.canSubmitForReview ? "Ready to send to admin"
              : "Preview your page before review";
  const detail = !progress ? "Your saved profile is unchanged. Check the status again to see your next step."
    : waiting ? "Your profile was sent to admin and is still private. Once approved, return here to publish it."
      : dirty ? "Save the section you’re editing before continuing."
        : required.length ? "Complete the items in your checklist so you can preview and submit your profile."
          : progress.canPublish ? "Admin has approved your profile. Publish it when you’re ready for customers to see it."
            : progress.canSubmitForReview ? "Your page is private and hasn’t been sent for this review yet. Submit it so admin can approve it."
              : "Check how your saved page looks to customers. Then confirm the preview before continuing.";
  const disabled = busy || dirty;

  return (
    <section id="profile-publication" className="mb-4 scroll-mt-4 rounded-2xl border border-[#cddbd4] bg-[#f3f7f3] p-4 sm:p-5" aria-labelledby="publication-title">
      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#36564c]">
        <ClipboardCheck size={17} aria-hidden="true" /> Profile approval &amp; publishing
      </div>
      <ol aria-label="Publication steps" className="my-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {steps.map((label, index) => (
          <li key={label} aria-current={progress && index === stage ? "step" : undefined} className={`flex min-w-0 items-center gap-1.5 rounded-lg border px-2 py-2 text-xs font-semibold ${progress && index === stage ? "border-[#36564c] bg-[#e2eee7] text-[#183e38]" : "border-[#dce5df] bg-white text-slate-600"}`}>
            {progress && index < stage ? <Check size={13} className="shrink-0" aria-hidden="true" /> : <span>{index + 1}.</span>}
            {label}
          </li>
        ))}
      </ol>
      <div role="status">
        <h2 id="publication-title" className="text-lg font-semibold text-[#183e38]">{title}</h2>
        <p className="mt-1 text-sm leading-6 text-slate-700">{detail}</p>
      </div>
      {error && <p role="alert" className="mt-2 rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      {!progress ? (
        <button type="button" className={`${actionStyle} mt-3`} disabled={busy} onClick={onRefresh}>Check status again</button>
      ) : waiting ? (
        <button type="button" className="mt-2 min-h-11 text-sm font-semibold text-[#36564c] underline underline-offset-4 disabled:opacity-50" disabled={busy} onClick={onRefresh}>Refresh review status</button>
      ) : !dirty && (
        <div className="mt-3">
          {required.length ? (
            <Link href="/vendor/business#business-setup" className={actionStyle}>See what’s missing <ArrowRight size={16} aria-hidden="true" /></Link>
          ) : progress.canPublish ? (
            <button type="button" className={actionStyle} disabled={disabled} onClick={onPublish}>{busy ? "Please wait…" : "Publish my page"}</button>
          ) : progress.canSubmitForReview ? (
            <button type="button" className={actionStyle} disabled={disabled} onClick={onSubmit}>{busy ? "Please wait…" : "Submit for review"}</button>
          ) : customerView ? (
            <button type="button" className={actionStyle} disabled={disabled} onClick={onConfirmPreview}>{busy ? "Please wait…" : "I’ve checked my page"}</button>
          ) : (
            <button type="button" className={actionStyle} disabled={disabled} onClick={onPreview}>Preview my page <ArrowRight size={16} aria-hidden="true" /></button>
          )}
        </div>
      )}
    </section>
  );
}
