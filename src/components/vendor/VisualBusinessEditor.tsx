"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import Link from "next/link";
import { isAxiosError } from "axios";
import { previewSignature, setupProgress } from "@/components/vendor/setup-progress";
import { SendForApproval, VendorPublicationStatus } from "@/components/vendor/VendorPublicationStatus";
import { Pencil, Eye, X, Save, ArrowLeft } from "lucide-react";
import api from "@/lib/api";
import { mapBusinessData } from "@/lib/map-business-profile";
import { publicContactUrl } from "@/lib/vendor-contact";
import { useBusinessProfile } from "@/contexts/BusinessProfileContext";
import { useLanguage } from "@/lib/language";
import { VisualProfileFields } from "@/components/vendor/VisualProfileFields";
import { DEFAULT_PROFILE_BANNER_FRAME, DEFAULT_VENDOR_COVER_FRAME } from "@/lib/vendor-cover-frame";
import {
  ProfileData,
  Section,
  sectionNames,
  sectionPayload,
} from "@/components/vendor/visual-profile-model";
import { FullBusinessProfile } from "@/types/business-profile";
import { BusinessHero } from "@/components/business/BusinessHero";
import { BusinessAbout } from "@/components/business/BusinessAbout";
import { BusinessFeatures } from "@/components/business/BusinessFeatures";
import { BusinessGallery } from "@/components/business/BusinessGallery";
import { BusinessPackages } from "@/components/business/BusinessPackages";
import { BusinessReviews } from "@/components/business/BusinessReviews";
import { BusinessFAQ } from "@/components/business/BusinessFAQ";
import { BusinessPolicies } from "@/components/business/BusinessPolicies";
import { BusinessAvailability } from "@/components/business/BusinessAvailability";
import { VendorAvailabilityCalendar } from "@/components/vendor/VendorAvailabilityCalendar";
import { BusinessHours } from "@/components/business/BusinessHours";
import { BusinessContact } from "@/components/business/BusinessContact";
import { BusinessLocation } from "@/components/business/BusinessLocation";
import profileLayout from "@/components/business/ProfileLayout.module.css";
import {
  ProfileSection,
  profileSectionOrder,
} from "@/components/business/ProfileSection";

const editorSectionNames = { ...sectionNames, availability: "Availability" };
type EditorSection = keyof typeof editorSectionNames;

function publicationError(error: unknown, fallback: string) {
  const message = isAxiosError(error) ? error.response?.data?.message : null;
  return typeof message === "string" ? message : fallback;
}

function EditableSection({
  name,
  editing,
  selected,
  onEdit,
  children,
}: {
  name: Section;
  editing: boolean;
  selected: boolean;
  onEdit: () => void;
  children: ReactNode;
}) {
  return (
    <section
      data-profile-section={name}
      className={`${profileLayout.section} visual-section ${profileSectionOrder[name]} lg:order-none ${editing ? "visual-section-editable" : ""} ${selected ? "visual-section-selected" : ""}`}
    >
      {editing && (
        <div className="visual-section-bar">
          <span>{sectionNames[name]}</span>
          <button
            type="button"
            onClick={onEdit}
            aria-label={`Edit ${sectionNames[name]}`}
          >
            <Pencil size={13} />
            Edit
          </button>
        </div>
      )}
      {children}
    </section>
  );
}

export function VisualBusinessEditor() {
  const { t } = useLanguage();
  const { updateBusinessLocally } = useBusinessProfile();
  const [saved, setSaved] = useState<ProfileData | null>(null);
  const [draft, setDraft] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [publication, setPublication] = useState<{
    vendorStatus: string;
    emailVerified: boolean;
    status?: ProfileData["status"];
    reviewStale?: boolean;
    informationRequest?: string | null;
    rejectionReason?: string | null;
  } | null>(null);
  const [error, setError] = useState("");
  const [active, setActive] = useState<EditorSection | null>(null);
  const [customerView, setCustomerView] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [serviceId, setServiceId] = useState("");
  const [removedPhoto, setRemovedPhoto] = useState("");
  const files = useRef<
    Record<string, { file: File; url: string; uploadedUrl?: string }>
  >({});
  const trigger = useRef<HTMLElement | null>(null);
  const panel = useRef<HTMLElement>(null);
  const dirty =
    !!saved && !!draft && JSON.stringify(saved) !== JSON.stringify(draft);
  const releaseFiles = useCallback(() => {
    Object.values(files.current).forEach((item) =>
      URL.revokeObjectURL(item.url),
    );
    files.current = {};
  }, []);
  const readPublication = useCallback(async () => {
    try {
      const { data } = await api.get<NonNullable<typeof publication>>("/vendor/business/onboarding/status");
      setPublication(data);
      return data;
    } catch {
      setPublication(null);
    }
  }, []);
  const load = useCallback(() => {
    return Promise.all([
      api.get("/vendor/business"),
      api.get("/vendor/packages"),
      api.get("/vendor/gallery"),
    ])
      .then(([profile, packages, gallery]) => {
        const value: ProfileData = {
          ...profile.data,
          profileSettings: {
            ...profile.data.profileSettings,
            features: mapBusinessData(profile.data)?.featureGroups || [],
            policies: {
              ...profile.data.profileSettings?.policies,
              bookingPolicy:
                profile.data.profileSettings?.policies?.bookingPolicy ??
                profile.data.profileSettings?.policies?.booking ??
                "",
              cancellationPolicy:
                profile.data.profileSettings?.policies?.cancellationPolicy ??
                profile.data.profileSettings?.policies?.cancellation ??
                "",
              paymentPolicy:
                profile.data.profileSettings?.policies?.paymentPolicy ??
                profile.data.profileSettings?.policies?.payment ??
                "",
            },
            faqs:
              profile.data.profileSettings?.faqs ||
              profile.data.profileSettings?.faq ||
              [],
          },
          packages: packages.data,
          galleries: gallery.data,
        };
        setSaved(value);
        setDraft(value);
        setError("");
      })
      .catch(() => {
        setError("We couldn’t load your business page. Please try again.");
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);
  useEffect(() => {
    void load();
    void readPublication();
    return releaseFiles;
  }, [load, readPublication, releaseFiles]);
  useEffect(() => {
    if (!dirty && !saving) return;
    const unload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    const click = (event: MouseEvent) => {
      const link = (event.target as Element).closest("a");
      if (
        link &&
        link.target !== "_blank" &&
        !event.ctrlKey &&
        !event.metaKey &&
        (saving ||
          !window.confirm("Discard your unsaved profile changes and leave?"))
      ) {
        event.preventDefault();
        event.stopPropagation();
      }
    };
    window.addEventListener("beforeunload", unload);
    document.addEventListener("click", click, true);
    return () => {
      window.removeEventListener("beforeunload", unload);
      document.removeEventListener("click", click, true);
    };
  }, [dirty, saving]);

  function close() {
    if (saving || (dirty && !window.confirm("Discard your unsaved changes?")))
      return;
    setDraft(saved);
    setActive(null);
    setRemovedPhoto("");
    setError("");
    releaseFiles();
    trigger.current?.focus();
  }
  function edit(section: EditorSection) {
    if (
      saving ||
      (dirty &&
        !window.confirm(
          "Discard your unsaved changes before editing another section?",
        ))
    )
      return;
    releaseFiles();
    setDraft(saved);
    setError("");
    setNotice("");
    setRemovedPhoto("");
    setServiceId("");
    setActive(section);
    trigger.current = document.activeElement as HTMLElement;
    requestAnimationFrame(() => {
      panel.current?.focus({ preventScroll: true });
    });
  }
  function selectService(id: string) {
    if (
      !saved ||
      (dirty && !window.confirm("Discard changes to this service?"))
    )
      return;
    releaseFiles();
    setError("");
    setServiceId(id);
    setDraft(
      id === "__new__"
        ? {
            ...saved,
            packages: [
              ...saved.packages,
              {
                id,
                name: "",
                description: "",
                price: "",
                duration: "",
                image: "",
                features: [],
                status: "ACTIVE",
              },
            ],
          }
        : saved,
    );
  }
  function onFile(file: File, field: string) {
    if (!draft) return;
    const allowed =
      field === "gallery"
        ? ["image/jpeg", "image/png", "image/webp", "video/mp4"]
        : ["image/jpeg", "image/png", "image/webp"];
    if (!allowed.includes(file.type) || file.size > 5 * 1024 * 1024) {
      setError(
        "Choose a supported image (or MP4 for gallery), no larger than 5 MB.",
      );
      return;
    }
    if (files.current[field]) URL.revokeObjectURL(files.current[field].url);
    const url = URL.createObjectURL(file);
    files.current[field] = { file, url };
    setError("");
    if (field === "gallery")
      setDraft({
        ...draft,
        galleries: [
          ...draft.galleries,
          {
            id: "__new__",
            url,
            type: file.type === "video/mp4" ? "VIDEO" : "IMAGE",
          },
        ],
      });
    else if (field === "serviceImage")
      setDraft({
        ...draft,
        packages: draft.packages.map((item) =>
          item.id === serviceId ? { ...item, image: url } : item,
        ),
      });
    else if (field === "coverImage") setDraft({ ...draft, coverImage: url, profileSettings: { ...draft.profileSettings, vendorCardCover: DEFAULT_VENDOR_COVER_FRAME } });
    else if (field === "profileBannerImage") setDraft({
      ...draft,
      profileSettings: { ...draft.profileSettings, profileBannerImage: url, profileBannerFrame: DEFAULT_PROFILE_BANNER_FRAME },
    });
    else setDraft({ ...draft, [field]: url });
  }
  async function upload(field: string) {
    const item = files.current[field];
    if (!item) return "";
    if (item.uploadedUrl) return item.uploadedUrl;
    const body = new FormData();
    body.append("file", item.file);
    const response = await api.post("/vendor/business/upload", body, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    item.uploadedUrl = response.data.url;
    return item.uploadedUrl!;
  }
  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (!draft || !saved || !active || active === "availability" || saving) return;
    setError("");
    if (active === "hero" && !draft.name?.trim()) {
      setError("Enter your business name.");
      return;
    }
    if (
      active === "location" &&
      (!draft.address?.trim() || !draft.city?.trim())
    ) {
      setError("Enter your address and city.");
      return;
    }
    if (
      active === "faq" &&
      draft.profileSettings.faqs?.some(
        (item) => !!item.question.trim() !== !!item.answer.trim(),
      )
    ) {
      setError(
        "Complete both the question and answer, or remove the unfinished question.",
      );
      return;
    }
    if (
      active === "hours" &&
      draft.profileSettings.openAroundTheClock !== true &&
      draft.profileSettings.hours?.some(
        (item) => !item.isClosed && (!item.openTime || !item.closeTime),
      )
    ) {
      setError(
        "Enter an opening and closing time for each edited day, or mark it closed.",
      );
      return;
    }
    for (const key of active === "contact"
      ? ["website", "facebook", "instagram", "youtube"]
      : active === "location"
        ? ["googleMapLocation"]
        : []) {
      if (draft[key]) {
        try {
          const url = new URL(String(draft[key]));
          if (!["https:", "http:"].includes(url.protocol)) throw Error();
        } catch {
          setError("Use full http:// or https:// web addresses.");
          return;
        }
      }
    }
    const tiktokInput = active === "contact" ? draft.profileSettings.tiktok?.trim() : "";
    const tiktok = tiktokInput ? publicContactUrl(tiktokInput, "tiktok") : "";
    if (tiktokInput && !tiktok) {
      setError("Enter a TikTok profile link, like https://www.tiktok.com/@yourbusiness.");
      return;
    }
    const service = draft.packages.find((item) => item.id === serviceId);
    if (
      active === "packages" &&
      (!service ||
        !service.name.trim() ||
        !Number.isFinite(Number(service.price || 0)) ||
        Number(service.price) < 0)
    ) {
      setError(
        "Enter a title and a price of zero or more, or leave the price blank.",
      );
      return;
    }
    setSaving(true);
    try {
      let next = { ...draft };
      if (active === "contact") {
        next.profileSettings = { ...next.profileSettings, tiktok: tiktok ?? "" };
      }
      if (active === "gallery") {
        if (removedPhoto) {
          await api.delete(`/vendor/gallery/${removedPhoto}`);
        } else if (files.current.gallery) {
          const body = new FormData();
          body.append("file", files.current.gallery.file);
          const response = await api.post("/vendor/gallery/upload", body, {
            headers: { "Content-Type": "multipart/form-data" },
          });
          next = {
            ...next,
            galleries: next.galleries.map((item) =>
              item.id === "__new__" ? response.data : item,
            ),
          };
        }
      } else if (active === "packages" && service) {
        const { id, ...values } = service;
        const payload = {
          ...values,
          price: Number(values.price),
          features: values.features.map((item) => item.trim()).filter(Boolean),
          image: files.current.serviceImage
            ? await upload("serviceImage")
            : values.image,
        };
        const response =
          id === "__new__"
            ? await api.post("/vendor/packages", payload)
            : await api.patch(`/vendor/packages/${id}`, payload);
        next = {
          ...next,
          packages: next.packages.map((item) =>
            item.id === id
              ? { ...service, ...payload, ...response.data }
              : item,
          ),
        };
      } else {
        if (active === "hero") {
          for (const field of ["logo", "coverImage"])
            if (files.current[field])
              next = { ...next, [field]: await upload(field) };
          if (files.current.profileBannerImage && next.profileSettings.profileBannerImage)
            next = { ...next, profileSettings: { ...next.profileSettings, profileBannerImage: await upload("profileBannerImage") } };
        }
        await api.patch("/vendor/business", sectionPayload(active, next));
        if (active === "hours" && next.profileSettings.openAroundTheClock === true)
          next = { ...next, profileSettings: { ...next.profileSettings, hours: saved.profileSettings.hours } };
      }
      setSaved(next);
      setDraft(next);
      updateBusinessLocally(next);
      setActive(null);
      setRemovedPhoto("");
      releaseFiles();
      setNotice(next.status === "ACTIVE" ? "Changes saved. Your public page uses these saved details." : "Changes saved. Your page is still private.");
      if (next.status !== "ACTIVE") await readPublication();
      trigger.current?.focus();
    } catch {
      setError(
        "Could not save these changes. Your edits are still here. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  }
  async function confirmReview() {
    if (!saved || dirty || saving) return;
    setSaving(true);
    setError("");
    try {
      const setupReview = {
        signature: previewSignature(saved, saved.packages, saved.galleries),
        reviewedAt: new Date().toISOString(),
      };
      await api.patch("/vendor/business", { profileSettings: { setupReview } });
      const next = {
        ...saved,
        profileSettings: { ...saved.profileSettings, setupReview },
      };
      setSaved(next);
      setDraft(next);
      updateBusinessLocally({ profileSettings: { setupReview } });
      setNotice("Preview checked.");
    } catch {
      setError("Could not save your review. Please try again.");
    } finally {
      setSaving(false);
    }
  }
  async function togglePublish() {
    if (!saved || dirty || saving) return;
    if (saved.status !== "ACTIVE" && !publicationProgress?.canPublish) return;
    if (
      saved.status === "ACTIVE" &&
      !window.confirm("Hide your business page? Existing bookings will remain.")
    )
      return;
    setSaving(true);
    setError("");
    try {
      const status = saved.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";
      await api.patch(
        `/vendor/business/${status === "ACTIVE" ? "publish" : "unpublish"}`,
      );
      const next = { ...saved, status };
      setSaved(next);
      setDraft(next);
      updateBusinessLocally({ status });
      setNotice(
        status === "ACTIVE"
          ? "Your page is now visible to customers."
          : "Your page is now hidden from customers.",
      );
    } catch (err: unknown) {
      setError(publicationError(err, "Could not update visibility. Please try again."));
      await readPublication();
    } finally {
      setSaving(false);
    }
  }
  async function submitForReview() {
    if (!saved || dirty || saving || !publicationProgress?.canSubmitForReview) return;
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const { data } = await api.post("/vendor/business/profile-review");
      setPublication((previous) => previous ? { ...previous, ...data, informationRequest: null, rejectionReason: null } : previous);
      const next = { ...saved, vendorStatus: data.vendorStatus, informationRequest: null, rejectionReason: null };
      setSaved(next);
      setDraft(next);
      updateBusinessLocally({ vendorStatus: data.vendorStatus, informationRequest: null, rejectionReason: null });
    } catch (err: unknown) {
      setError(publicationError(err, "Could not submit your profile for review. Please try again."));
      await readPublication();
    } finally {
      setSaving(false);
    }
  }
  if (loading) return <p className="p-8">Loading your business page…</p>;
  if (!draft || !saved)
    return (
      <div role="alert" className="vendor-panel p-6">
        {error}
        <button onClick={load} className="ml-3 underline">
          Try again
        </button>
      </div>
    );
  const publicationProgress = publication
    ? setupProgress(saved, saved.packages, publication, saved.galleries)
    : null;
  const feedback = publication
    ? publication.informationRequest || publication.rejectionReason
    : saved.informationRequest || saved.rejectionReason;
  const business = mapBusinessData({
    ...draft,
    packages: draft.packages.filter((item) => item.status === "ACTIVE"),
  }) as FullBusinessProfile & { blockedDates: string[] };
  const wrap = (name: Section, child: ReactNode) =>
    child == null ? null : (
      <EditableSection
        name={name}
        editing={!customerView}
        selected={active === name}
        onEdit={() => edit(name)}
      >
        {child}
      </EditableSection>
    );
  const empty = (text: string) => (
    <div className="rounded-2xl border border-dashed p-8 text-center text-sm text-slate-500">
      {text}
    </div>
  );
  return (
    <div
      className={`visual-editor ${active && !customerView ? "visual-editor-open" : ""}`}
    >
      {saved.status !== "ACTIVE" && (
        <VendorPublicationStatus
          progress={publicationProgress}
          dirty={dirty}
          busy={saving}
          error={!active ? error : ""}
          onSubmit={submitForReview}
          onRefresh={async () => {
            setSaving(true);
            setError("");
            const latest = await readPublication();
            if (latest?.status === "ACTIVE") {
              const visibility = {
                status: latest.status,
                vendorStatus: latest.vendorStatus,
                informationRequest: null,
                rejectionReason: null,
              };
              setSaved((current) => current && { ...current, ...visibility });
              setDraft((current) => current && { ...current, ...visibility });
              updateBusinessLocally(visibility);
            } else if (!latest) {
              setError("Could not refresh review status. Please try again.");
            }
            setSaving(false);
          }}
          onPublish={togglePublish}
        />
      )}
      <div className="visual-editor-topbar">
        <Link
          href="/vendor/business"
          className="inline-flex items-center gap-2 text-xs"
        >
          <ArrowLeft size={14} />
          All business sections
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            className="business-subtle-button"
            aria-pressed={customerView}
            onClick={() => setCustomerView(!customerView)}
          >
            <Eye size={14} />
            {customerView ? "Back to editing" : "View as customer"}
          </button>
          {customerView && (saved.status === "ACTIVE" || publicationProgress?.canPublish) && (
            <button
              type="button"
              disabled={dirty || saving}
              onClick={confirmReview}
              className="business-subtle-button disabled:opacity-40"
            >
              {saving ? "Saving…" : "I’ve checked my page"}
            </button>
          )}
          {saved.status === "ACTIVE" && (
            <button
              type="button"
              disabled={dirty || saving}
              onClick={togglePublish}
              className="business-subtle-button disabled:opacity-40"
            >
              {saved.status === "ACTIVE"
                ? "Hide My Page"
                : "Make My Page Visible"}
            </button>
          )}
        </div>
      </div>
      <div className="visual-editor-intro mb-5 mt-4">
        <h1 className="text-xl font-semibold text-[#183e38]">
          {customerView ? "Customer view" : "Edit My Business Page"}
        </h1>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          {customerView
            ? "Editing controls are hidden. Customer booking actions are disabled in this preview."
            : "Choose Edit beside a section. See your changes here, then save when you’re happy."}
        </p>
        <p className="visual-editor-status mt-2 text-sm leading-6 font-medium text-[#986c22]">
          {dirty
            ? "Unsaved preview — customers still see your saved page."
            : saved.status === "ACTIVE"
              ? "Your page is live. Saved edits appear publicly."
              : "Your page is hidden. Saving edits does not publish it."}
        </p>
        {typeof feedback === "string" && feedback && (
          <p role="status" className="mt-3 whitespace-pre-wrap rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
            <strong>Review team feedback:</strong>{" "}
            {feedback}
          </p>
        )}
        {notice && (
          <p role="status" className="mt-2 text-sm text-emerald-700">
            {notice}
          </p>
        )}
        {customerView && (
          <Link
            href="/vendor/business#business-setup"
            className="mt-3 inline-block text-sm font-semibold text-[#36564c] underline"
          >
            Back to setup checklist
          </Link>
        )}
        {error && !active && saved.status === "ACTIVE" && (
          <p role="alert" className="mt-2 text-sm text-red-700">
            {error}
          </p>
        )}
      </div>
      <div className={`${profileLayout.canvas} visual-canvas`}>
        {wrap("hero", <BusinessHero
          business={business}
          contact={customerView ? (
            <ProfileSection name="contact">
              <BusinessContact contact={business.contact} embedded />
            </ProfileSection>
          ) : undefined}
        />)}
        <div className={`${profileLayout.sections} visual-profile-columns grid gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]`}>
          <div className="contents lg:block min-w-0 lg:space-y-5 lg:order-1">
            {wrap("about", <BusinessAbout business={business} />)}
            {wrap(
              "features",
              business.featureGroups.length ? (
                <BusinessFeatures featureGroups={business.featureGroups} />
              ) : !customerView ? (
                empty(
                  "Add amenities, equipment or the special features you offer.",
                )
              ) : null,
            )}
            {wrap(
              "gallery",
              business.gallery.length ? (
                <BusinessGallery gallery={business.gallery} />
              ) : !customerView ? (
                empty("Add photos or videos to show your best work.")
              ) : null,
            )}
            {wrap(
              "packages",
              <BusinessPackages
                packages={business.packages}
                businessName={business.name}
                categoryName={business.categoryName}
                businessId={business.id}
                blockedDates={business.blockedDates}
                whatsapp={business.contact.whatsapp}
                previewOnly
              />,
            )}
            <ProfileSection name="reviews">
              <BusinessReviews
                reviews={business.reviews}
                rating={business.rating}
                reviewCount={business.reviewCount}
              />
            </ProfileSection>
            {wrap(
              "faq",
              business.faq.length ? (
                <BusinessFAQ faq={business.faq} />
              ) : !customerView ? (
                empty("Answer common questions before customers ask.")
              ) : null,
            )}
            {wrap(
              "policies",
              <BusinessPolicies policies={business.policies} />,
            )}
          </div>
          <div className="contents lg:block min-w-0 lg:space-y-5 lg:order-2">
            {!customerView && wrap("contact", <BusinessContact contact={business.contact} />)}
            <ProfileSection name="previewNote">
              <p className="rounded-xl bg-slate-100 p-4 text-xs text-slate-500">
                Customer booking actions are disabled in this preview.
              </p>
            </ProfileSection>
            <ProfileSection name="availability">
              <BusinessAvailability
                blockedDates={business.blockedDates}
                action={!customerView && (
                  <button
                    type="button"
                    onClick={() => edit("availability")}
                    aria-expanded={active === "availability"}
                    className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-lg bg-[#173c34] px-3 text-xs font-semibold text-white hover:bg-[#214e43] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#173c34]"
                  >
                    <Pencil aria-hidden="true" className="size-3.5" />
                    Edit availability
                  </button>
                )}
              />
            </ProfileSection>
            {wrap("hours", <BusinessHours hours={business.businessHours} openAroundTheClock={business.openAroundTheClock} />)}
            {wrap(
              "location",
              <BusinessLocation location={business.location} />,
            )}
          </div>
        </div>
      </div>
      {saved.status !== "ACTIVE" && (publicationProgress?.canSubmitForReview || publicationProgress?.waitingForReview) ? (
        <div id="profile-approval-footer" className="mt-6 rounded-2xl border border-[#cddbd4] bg-[#f3f7f3] p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p role="status" className="min-w-0 flex-1 basis-64 text-sm leading-6 text-slate-700">
              {t(dirty ? "Save the section you’re editing before continuing."
                : publicationProgress.waitingForReview ? "Waiting for admin approval"
                : "Ready to send for admin approval")}
            </p>
            {!dirty && publicationProgress.canSubmitForReview && (
              <SendForApproval busy={saving} onSubmit={submitForReview} />
            )}
          </div>
          {!active && error && <p className="mt-2 text-sm text-red-800">{error}</p>}
        </div>
      ) : customerView && saved.status !== "ACTIVE" && publicationProgress?.needsReview && (
        <div className="mt-5 flex justify-center">
          <a href="#profile-publication" className="vendor-primary">
            {t("Back to approval steps")} ↑
          </a>
        </div>
      )}
      {active && !customerView && (
        <aside
          ref={panel}
          tabIndex={-1}
          aria-label={`Editing ${editorSectionNames[active]}`}
          className="visual-edit-panel"
          onKeyDown={(e) => {
            if (e.key === "Escape") close();
          }}
        >
            <header className="flex shrink-0 items-start justify-between gap-3 border-b p-5">
              <div>
                <p className="mb-1 text-[10px] uppercase tracking-widest text-slate-500">
                  Edit this section
                </p>
                <h2 className="text-base font-semibold text-[#183e38]">
                  {editorSectionNames[active]}
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close editor"
                onClick={close}
                disabled={saving}
                className="rounded-lg p-2 hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </header>
          {active === "availability" ? (
            <div className="visual-fields min-h-0 flex-1 overflow-y-auto p-5">
              <VendorAvailabilityCalendar
                embedded
                onSavingChange={setSaving}
                onSaved={(update) => {
                  const applyUpdate = (profile: ProfileData | null) =>
                    profile && { ...profile, profileSettings: { ...profile.profileSettings, ...update } };
                  setSaved(applyUpdate);
                  setDraft(applyUpdate);
                  updateBusinessLocally({ profileSettings: update });
                }}
              />
            </div>
          ) : (
          <form onSubmit={save} className="flex min-h-0 flex-1 flex-col">
            <fieldset
              disabled={saving}
              className="visual-fields min-h-0 flex-1 space-y-5 overflow-y-auto p-5"
            >
              <legend className="sr-only">{sectionNames[active]}</legend>
              <VisualProfileFields
                section={active}
                data={draft}
                setData={setDraft}
                serviceId={serviceId}
                selectService={selectService}
                onFile={onFile}
                galleryPending={
                  !!removedPhoto ||
                  draft.galleries.some((item) => item.id === "__new__")
                }
                removePhoto={(id) => {
                  setRemovedPhoto(id);
                  setDraft({
                    ...draft,
                    galleries: draft.galleries.filter((item) => item.id !== id),
                  });
                }}
              />
              {error && (
                <p
                  role="alert"
                  className="rounded-xl bg-red-50 p-3 text-sm text-red-700"
                >
                  {error}
                </p>
              )}
            </fieldset>
            <footer className="border-t bg-[#f6f8f2] p-4">
              <p role="status" className="mb-3 text-xs text-slate-600">
                {saving
                  ? "Saving…"
                  : dirty
                    ? "Unsaved changes — preview only"
                    : "No unsaved changes"}
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={saving}
                  onClick={close}
                  className="business-subtle-button flex-1"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!dirty || saving}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#183e38] px-3 py-3 text-xs font-semibold text-white disabled:opacity-40"
                >
                  <Save size={14} />
                  {saving ? "Saving…" : "Save changes"}
                </button>
              </div>
            </footer>
          </form>
          )}
        </aside>
      )}
    </div>
  );
}
