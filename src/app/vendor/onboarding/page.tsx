"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useBusinessProfile } from "@/contexts/BusinessProfileContext";
import { useRouter } from "next/navigation";
import api from "@/lib/api";
import { LanguageSwitch, useLanguage } from "@/lib/language";
import { SRI_LANKA_DISTRICTS, SRI_LANKA_PROVINCES_DISTRICTS } from "@/lib/districts";
import { IslandWideServiceField } from "@/components/vendor/IslandWideServiceField";
import { BusinessCategorySelector } from "@/components/categories/BusinessCategorySelector";
import { VendorCoverFraming } from "@/components/vendor/VendorCoverFraming";
import { DEFAULT_VENDOR_COVER_FRAME, normalizeVendorCoverFrame } from "@/lib/vendor-cover-frame";
import { useAuth } from "@/lib/auth-context";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  CheckCircle2,
  Store,
  MapPin,
  UploadCloud,
  FileText,
  ChevronRight,
  ChevronLeft,
} from "lucide-react";

export default function VendorOnboardingWizard() {
  const router = useRouter();
  const { user } = useAuth();
  const [draftReady, setDraftReady] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const draftKey = user ? `vendor-application-draft:${user.id}` : null;
  const { language, t } = useLanguage();
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const {
    business,
    isLoading: profileLoading,
    refreshBusiness,
  } = useBusinessProfile();
  const isRevision = ["NEEDS_INFO", "REJECTED"].includes(
    business?.vendorStatus,
  );
  const [loadedId, setLoadedId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    email: "",
    phone: "",
    website: "",
    categoryId: "",
    categoryIds: [] as string[],
    customCategoryRequests: [] as string[],
    address: "",
    city: "",
    servesIslandWide: false,
    district: "",
    province: "",
    zipCode: "",
    logo: "",
    coverImage: "",
    vendorCardCover: DEFAULT_VENDOR_COVER_FRAME,
  });

  useEffect(() => {
    if (!draftKey || profileLoading || draftReady) return;
    if (!business) {
      try {
        const saved = JSON.parse(sessionStorage.getItem(draftKey) || "null");
        if (
          saved &&
          Date.now() - saved.savedAt < 86400000 &&
          saved.fields &&
          typeof saved.fields === "object"
        ) {
          setFormData(
            (previous) =>
              Object.fromEntries(
                Object.keys(previous).map((key) => [
                  key,
                  key === "servesIslandWide" ? saved.fields[key] === true :
                  key === "vendorCardCover" ? normalizeVendorCoverFrame(saved.fields[key]) : ["categoryIds", "customCategoryRequests"].includes(key)
                    ? Array.isArray(saved.fields[key])
                      ? saved.fields[key].filter(
                          (v: unknown) => typeof v === "string",
                        )
                      : []
                    : typeof saved.fields[key] === "string"
                      ? saved.fields[key]
                      : previous[key as keyof typeof previous],
                ]),
              ) as typeof previous,
          );
        }
      } catch {
        /* Storage can be unavailable; the form still works. */
      }
    }
    setDraftReady(true);
  }, [draftKey, profileLoading, business, draftReady]);

  useEffect(() => {
    if (!draftKey || !draftReady || business || submitted) return;
    try {
      sessionStorage.setItem(
        draftKey,
        JSON.stringify({ savedAt: Date.now(), fields: formData }),
      );
    } catch {}
  }, [draftKey, draftReady, business, submitted, formData]);

  useEffect(() => {
    if (
      submitted ||
      business ||
      !Object.values(formData).some(
        (value) => typeof value === "string" && value.trim(),
      )
    )
      return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [formData, submitted, business]);

  useEffect(() => {
    if (isRevision && business && loadedId !== business.id) {
      setFormData(
        (previous) =>
          Object.fromEntries(
            Object.keys(previous).map((key) => [
              key,
              key === "servesIslandWide" ? business.profileSettings?.servesIslandWide === true :
              key === "vendorCardCover"
                ? normalizeVendorCoverFrame(business.profileSettings?.vendorCardCover)
                : key === "customCategoryRequests"
                ? business.profileSettings?.customCategoryRequests || []
                : key === "categoryIds"
                  ? business.categoryIds ||
                    business.profileSettings?.categoryIds ||
                    []
                  : business[key] || "",
            ]),
          ) as typeof previous,
      );
      setLoadedId(business.id);
    }
  }, [business, isRevision, loadedId]);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    field: "logo" | "coverImage",
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      return toast.error(t("Image size must be less than 5MB"));
    }

    const uploadData = new FormData();
    uploadData.append("file", file);

    try {
      toast.loading(t("Uploading photo…"), { id: `upload-${field}` });
      const res = await api.post("/vendor/business/upload", uploadData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setFormData((prev) => ({ ...prev, [field]: res.data.url, ...(field === "coverImage" ? { vendorCardCover: DEFAULT_VENDOR_COVER_FRAME } : {}) }));
      toast.success(t("Upload complete"), { id: `upload-${field}` });
    } catch (error) {
      toast.error(t("Upload failed"), { id: `upload-${field}` });
    }
  };

  const submitApplication = async (send: boolean) => {
    if (isSubmitting || submitted) return;
    setIsSubmitting(true);
    try {
      // Clean up form data: remove empty strings so Prisma uses null/default
      const payload: any = {};
      Object.keys(formData).forEach((key) => {
        const val = (formData as any)[key];
        if (
          val !== "" &&
          !["categoryIds", "customCategoryRequests", "vendorCardCover", "servesIslandWide"].includes(key)
        ) {
          payload[key] = val;
        }
      });
      payload.profileSettings = {
        customCategoryRequests: formData.customCategoryRequests,
        servesIslandWide: formData.servesIslandWide,
        ...(formData.coverImage ? { vendorCardCover: formData.vendorCardCover } : {}),
        categoryIds: [
          ...new Set(
            [formData.categoryId, ...formData.categoryIds].filter(Boolean),
          ),
        ],
      };

      if (!payload.categoryId) {
        toast.error(t("Please select a Business Category in Step 2."));
        setIsSubmitting(false);
        setStep(2);
        return;
      }
      if (!payload.name || !payload.email || !payload.phone) {
        toast.error(t("Please fill in all required fields in Step 1."));
        setIsSubmitting(false);
        setStep(1);
        return;
      }

      await api.post(
        isRevision
          ? "/vendor/business/onboarding/resubmit"
          : "/vendor/business/onboarding/wizard",
        payload,
      );
      setSubmitted(true);
      if (draftKey) {
        try {
          sessionStorage.removeItem(draftKey);
        } catch {}
      }
      if (send) {
        try {
          await api.post("/vendor/business/profile-review");
          toast.success(t("Waiting for admin approval"));
        } catch {
          toast.error(t("Details saved. Check approval status before retrying."));
        }
      } else {
        toast.success(t("Details saved. Your profile has not been sent for approval yet."));
      }
      await refreshBusiness().catch(() => undefined);
      router.push("/vendor#profile-publication");
    } catch (error: any) {
      toast.error(
        language === "en"
          ? error.response?.data?.message || t("Failed to submit application")
          : t("Failed to submit application"),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const steps = [
    { title: "Business Info", icon: Store },
    { title: "Category", icon: CheckCircle2 },
    { title: "Location", icon: MapPin },
    { title: "Media", icon: UploadCloud },
    { title: "Review", icon: FileText },
  ];

  if (profileLoading)
    return (
      <p role="status" className="p-8">
        Loading application…
      </p>
    );

  return (
    <div
      lang={language}
      className="py-8 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto"
    >
      <div>
        {isRevision && (
          <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-5 space-y-3">
            <h1 className="text-xl font-semibold">Update your application</h1>
            <p className="whitespace-pre-wrap">
              {business.informationRequest || business.rejectionReason}
            </p>
            <p>
              Your existing details and photos are kept. Correct what was
              requested, then send your profile for approval.
            </p>
            <Link href="/vendor/documents" className="underline">
              Verification document guidance
            </Link>
          </div>
        )}
        <div className="text-center mb-12">
          <LanguageSwitch disabled={isSubmitting} />
          <h2 className="text-3xl font-extrabold text-slate-900">
            {t("Partner Onboarding")}
          </h2>
          <p className="mt-2 text-lg text-slate-600">
            {t("Complete your profile to start accepting bookings.")}
          </p>
        </div>

        {/* Progress Tracker */}
        <div className="mb-8 flex items-center justify-between">
          {steps.map((s, index) => {
            const isActive = step === index + 1;
            const isCompleted = step > index + 1;
            return (
              <div
                key={index}
                className="flex flex-col items-center relative w-full"
              >
                <div
                  className={`h-10 w-10 rounded-full flex items-center justify-center border-2 z-10 bg-white ${isActive ? "border-blue-600 text-blue-600" : isCompleted ? "border-green-500 bg-green-500 text-white" : "border-slate-300 text-slate-400"}`}
                >
                  <s.icon className="h-5 w-5" />
                </div>
                <div className="mt-2 hidden sm:block mt-2 text-xs font-medium text-slate-500 text-center px-1">
                  {t(s.title)}
                </div>
                {index !== steps.length - 1 && (
                  <div
                    className={`absolute top-5 left-1/2 w-full h-0.5 ${isCompleted ? "bg-green-500" : "bg-slate-200"}`}
                    style={{ zIndex: 0 }}
                  />
                )}
              </div>
            );
          })}
        </div>

        <div className="bg-white shadow-xl rounded-2xl p-4 sm:p-8 mt-8 border border-slate-100">
          {step === 1 && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
              <h3 className="text-xl font-bold border-b pb-4">
                {t("Step 1: Business Information")}
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium">
                    {t("Business Name")} *
                  </label>
                  <Input
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">
                    {t("Description")}
                  </label>
                  <Textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    rows={4}
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">
                      {t("Business Email")} *
                    </label>
                    <Input
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleChange}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">
                      {t("Phone Number")} *
                    </label>
                    <Input
                      name="phone"
                      type="tel"
                      value={formData.phone}
                      onChange={handleChange}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
              <h3 className="text-xl font-bold border-b pb-4">
                {t("Step 2: Business Category")}
              </h3>
              <div className="space-y-4">
                <BusinessCategorySelector
                  required
                  categoryId={formData.categoryId}
                  categoryIds={formData.categoryIds}
                  customCategoryRequests={formData.customCategoryRequests}
                  onCustomCategoryRequestsChange={(names) =>
                    setFormData((previous) => ({
                      ...previous,
                      customCategoryRequests: names,
                    }))
                  }
                  onChange={(selection) =>
                    setFormData((previous) => ({ ...previous, ...selection }))
                  }
                />
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
              <h3 className="text-xl font-bold border-b pb-4">
                {t("Step 3: Location")}
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium">
                    {t("Street Address")}
                  </label>
                  <Input
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">{t("City")}</label>
                    <Input
                      name="city"
                      value={formData.city}
                      onChange={handleChange}
                    />
                  </div>
                  <div>
                    <label
                      className="text-sm font-medium"
                      htmlFor="onboarding-district"
                    >
                      {t("District")}
                    </label>
                    <select
                      id="onboarding-district"
                      name="district"
                      value={formData.district}
                      onChange={handleChange}
                      className="flex min-h-11 w-full rounded-md border bg-transparent px-3 py-2 text-sm"
                    >
                      <option value="">{t("Select district")}</option>
                      {SRI_LANKA_DISTRICTS.map((name) => (
                        <option key={name} value={name}>
                          {name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <IslandWideServiceField
                  checked={formData.servesIslandWide}
                  onChange={(servesIslandWide) => setFormData((previous) => ({ ...previous, servesIslandWide }))}
                  label={t("I serve customers island-wide")}
                  hint={t("Keep your actual business location above. Select this if you serve customers across Sri Lanka.")}
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium" htmlFor="onboarding-province">
                      {t("Province")}
                    </label>
                    <select
                      id="onboarding-province"
                      name="province"
                      value={formData.province}
                      onChange={handleChange}
                      className="flex min-h-11 w-full rounded-md border bg-transparent px-3 py-2 text-sm"
                    >
                      <option value="">{t("Select province")}</option>
                      {formData.province &&
                        !SRI_LANKA_PROVINCES_DISTRICTS.some(({ province }) => province === formData.province) && (
                          <option value={formData.province}>{formData.province}</option>
                        )}
                      {SRI_LANKA_PROVINCES_DISTRICTS.map(({ province }) => (
                        <option key={province} value={province}>{t(province)}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-sm font-medium">
                      {t("Zip Code")}
                    </label>
                    <Input
                      name="zipCode"
                      value={formData.zipCode}
                      onChange={handleChange}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
              <h3 className="text-xl font-bold border-b pb-4">
                {t("Step 4: Branding (Optional for now)")}
              </h3>

              <div className="space-y-6">
                <div>
                  <label className="text-sm font-medium text-slate-700 block mb-2">
                    {t("Business Logo")}
                  </label>
                  <div className="relative border-2 border-dashed rounded-xl p-6 text-center text-slate-500 bg-slate-50 hover:bg-slate-100 transition-colors">
                    {formData.logo ? (
                      <img
                        src={formData.logo}
                        alt="Logo"
                        className="mx-auto h-24 w-24 object-cover rounded-xl"
                      />
                    ) : (
                      <>
                        <UploadCloud className="h-8 w-8 mx-auto text-blue-500 mb-2" />
                        <p className="text-sm">{t("Upload Logo")}</p>
                      </>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleFileUpload(e, "logo")}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="onboarding-cover-image" className="text-sm font-medium text-slate-700 block mb-2">
                    {t("Cover Image")}
                  </label>
                  <div className="relative border-2 border-dashed rounded-xl p-6 text-center text-slate-500 bg-slate-50 hover:bg-slate-100 transition-colors">
                    {formData.coverImage ? (
                      <img
                        src={formData.coverImage}
                        alt="Cover"
                        className="mx-auto h-32 w-full object-cover rounded-xl"
                      />
                    ) : (
                      <>
                        <UploadCloud className="h-8 w-8 mx-auto text-blue-500 mb-2" />
                        <p className="text-sm">{t("Upload Cover Image")}</p>
                      </>
                    )}
                    <input
                      id="onboarding-cover-image"
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleFileUpload(e, "coverImage")}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                  </div>
                  <div className="mt-3">
                    <VendorCoverFraming src={formData.coverImage} value={formData.vendorCardCover} onChange={(vendorCardCover) => setFormData((previous) => ({ ...previous, vendorCardCover }))} />
                  </div>
                </div>
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
              <h3 className="text-xl font-bold border-b pb-4">
                {t("Step 5: Review & Submit")}
              </h3>
              {formData.customCategoryRequests.length > 0 && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm">
                  <p className="font-semibold">Custom categories requested</p>
                  <ul className="mt-2 list-inside list-disc break-words">
                    {formData.customCategoryRequests.map((name) => (
                      <li key={name}>{name}</li>
                    ))}
                  </ul>
                  <p className="mt-2 text-slate-600">
                    Our team will review these when you submit your finished profile.
                  </p>
                </div>
              )}
              <div className="bg-blue-50 p-6 rounded-xl border border-blue-100 text-blue-900">
                <h4 className="font-bold text-lg mb-2">
                  {t("Ready to join Nakathata.lk?")}
                </h4>
                <p className="text-sm">
                  {t(
                    "Your page goes live when approved. Photos and other details can be added later.",
                  )}
                </p>
              </div>
            </div>
          )}

          {step >= 2 && (
            <div className="mt-6 rounded-xl border border-[#e5c697] bg-[#fff8eb] p-4">
              {step !== 5 && <p className="mb-3 text-sm leading-6">{t("Your page goes live when approved. Photos and other details can be added later.")}</p>}
              <Button type="button" disabled={isSubmitting || submitted} onClick={() => submitApplication(true)}
                className="min-h-12 w-full bg-[#803d52] text-white hover:bg-[#672e40] sm:w-auto">
                {t(isSubmitting ? "Please wait…" : "Send for approval")}
              </Button>
            </div>
          )}
          {/* Navigation Controls */}
          <div className="flex flex-wrap justify-between gap-3 mt-10 pt-6 border-t">
            <Button
              variant="outline"
              onClick={() => setStep(step - 1)}
              disabled={step === 1 || isSubmitting}
            >
              <ChevronLeft className="h-4 w-4 mr-2" /> {t("Back")}
            </Button>

            {step < 5 ? (
              <Button
                onClick={() => setStep(step + 1)}
                disabled={isSubmitting || submitted}
                variant={step === 1 ? "default" : "outline"}
              >
                {t("Next")} <ChevronRight className="h-4 w-4 ml-2" />
              </Button>
            ) : (
              <div className="ml-auto flex min-w-0 flex-col items-end gap-2 text-right">
              <Button
                onClick={() => submitApplication(false)}
                disabled={isSubmitting || submitted}
                variant="outline"
              >
                {isSubmitting ? t("Saving…") : t("Save & continue")}{" "}
                <CheckCircle2 className="h-4 w-4 ml-2" />
              </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
