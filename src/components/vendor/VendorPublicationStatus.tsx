import Link from "next/link";
import { useLanguage } from "@/lib/language";
import { ArrowRight, ClipboardCheck } from "lucide-react";
import type { setupProgress } from "./setup-progress";

type Props = {
  progress: ReturnType<typeof setupProgress> | null;
  dirty: boolean;
  busy: boolean;
  error?: string;
  onSubmit: () => void;
  onRefresh: () => void;
  onPublish: () => void;
};

const actionStyle = "inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#183e38] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#25574d] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#183e38] disabled:cursor-not-allowed disabled:opacity-50 sm:w-fit";

export function SendForApproval({ busy, onSubmit }: Pick<Props, "busy" | "onSubmit">) {
  const { t } = useLanguage();
  return (
    <button type="button" className={actionStyle} disabled={busy} onClick={onSubmit}>
      {t(busy ? "Please wait…" : "Send for approval")} <ArrowRight size={16} aria-hidden="true" />
    </button>
  );
}

export function VendorPublicationStatus({
  progress, dirty, busy, error, onSubmit, onRefresh, onPublish,
}: Props) {
  const { t, language } = useLanguage();
  const waiting = progress?.waitingForReview;
  const title = !progress ? "Couldn’t check review status"
    : dirty ? "Save your edits first"
    : waiting ? "Waiting for admin approval"
    : progress.canSubmitForReview ? "Ready to send for admin approval"
    : progress.canPublish ? "Approved — publish your page"
    : "Check approval status";
  const detail = !progress ? "Check the status again to see your next step."
    : dirty ? "Save the section you’re editing before continuing."
    : waiting ? "Sent to Nakathata. Your page will go live when approved. No need to send it again."
    : progress.canPublish ? "Your approved page is currently hidden."
    : "";
  return (
    <section lang={language} id="profile-publication" className="mb-4 scroll-mt-4 rounded-2xl border border-[#cddbd4] bg-[#f3f7f3] p-4 sm:p-5" aria-labelledby="publication-title">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0 flex-1 basis-64" role="status">
          <h2 id="publication-title" className="flex items-center gap-2 text-lg font-semibold">
            <ClipboardCheck size={20} aria-hidden="true" className="shrink-0" />{t(title)}
          </h2>
          {detail && <p className="mt-1 text-sm leading-6 text-slate-700">{t(detail)}</p>}
        </div>
        {!dirty && (progress?.canSubmitForReview ? (
          <SendForApproval busy={busy} onSubmit={onSubmit} />
        ) : progress?.canPublish ? (
          <button type="button" className={actionStyle} disabled={busy} onClick={onPublish}>{t(busy ? "Please wait…" : "Publish my page")}</button>
        ) : progress?.blockers[0] ? (
          <Link href={progress.blockers[0].href} className={actionStyle}>{t(progress.blockers[0].label)}</Link>
        ) : (
          <button type="button" className="min-h-11 text-sm font-semibold underline underline-offset-4" disabled={busy} onClick={onRefresh}>{t(waiting ? "Refresh review status" : "Check status again")}</button>
        ))}
      </div>
      {error && <p role="alert" className="mt-2 rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}
    </section>
  );
}
