"use client";

import { Plus, Trash2 } from "lucide-react";
import { ProfileData, Section, Service, lines } from "./visual-profile-model";
import { serviceCardCopy } from "@/lib/service-card-copy";
import { VendorCoverFraming } from "./VendorCoverFraming";
import { IslandWideServiceField } from "./IslandWideServiceField";
import { OpenAroundTheClockField } from "./OpenAroundTheClockField";

type Props = {
  section: Section;
  data: ProfileData;
  setData: (data: ProfileData) => void;
  onFile: (file: File, field: string) => void;
  serviceId: string;
  selectService: (id: string) => void;
  removePhoto: (id: string) => void;
  galleryPending: boolean;
};

export function VisualProfileFields({
  section,
  data,
  setData,
  onFile,
  serviceId,
  selectService,
  removePhoto,
  galleryPending,
}: Props) {
  const setting = (key: string, value: unknown) =>
    setData({
      ...data,
      profileSettings: { ...data.profileSettings, [key]: value },
    });
  const field = (
    key: string,
    label: string,
    multiline = false,
    type = "text",
  ) => (
    <label key={key} className="visual-field">
      {label}
      {multiline ? (
        <textarea
          rows={4}
          value={String(data[key] || "")}
          onChange={(e) => setData({ ...data, [key]: e.target.value })}
        />
      ) : (
        <input
          type={type}
          value={String(data[key] || "")}
          onChange={(e) => setData({ ...data, [key]: e.target.value })}
        />
      )}
    </label>
  );
  const upload = (key: string, label: string, video = false) => (
    <label key={key} className="visual-field">
      {label}
      <input
        type="file"
        accept={
          video
            ? "image/jpeg,image/png,image/webp,video/mp4"
            : "image/jpeg,image/png,image/webp"
        }
        onChange={(e) => {
          if (e.target.files?.[0]) onFile(e.target.files[0], key);
          e.target.value = "";
        }}
      />
      <span className="text-xs font-normal text-slate-500">
        {video ? "JPG, PNG, WebP or MP4" : "JPG, PNG or WebP"} · up to 5 MB.
        Uploaded when you save.
      </span>
    </label>
  );
  if (section === "hero")
    return (
      <>
        {field("name", "Business name")}
        {upload("coverImage", "Replace cover photo (vendor card)")}
        <VendorCoverFraming src={data.coverImage} value={data.profileSettings.vendorCardCover} onChange={(frame) => setting("vendorCardCover", frame)} />
        {upload("profileBannerImage", "Upload profile banner (optional)")}
        {data.profileSettings.profileBannerImage ? (
          <>
            <VendorCoverFraming banner src={data.profileSettings.profileBannerImage} value={data.profileSettings.profileBannerFrame} onChange={(frame) => setting("profileBannerFrame", frame)} />
            <button type="button" onClick={() => setting("profileBannerImage", "")} className="min-h-11 text-left text-sm font-medium text-[#355746] underline">Remove profile banner</button>
          </>
        ) : <p className="text-sm text-slate-600">Use a wide photo around 1600 × 400 px. If you don’t upload one, your profile uses your existing cover photo.</p>}
        {upload("logo", "Replace logo")}
      </>
    );
  if (section === "about")
    return (
      <>
        {field("description", "Tell customers about your business", true)}
        <label className="visual-field">
          Years in business (optional)
          <input
            name="yearsOfExperience"
            placeholder="e.g. 5"
            type="number"
            inputMode="numeric"
            min={1}
            max={Number.MAX_SAFE_INTEGER}
            step={1}
            value={data.profileSettings.yearsOfExperience ?? ""}
            onChange={(event) => {
              const input = event.currentTarget;
              setting("yearsOfExperience", input.value === "" ? null : input.valueAsNumber);
            }}
          />
          <span className="text-xs font-normal text-slate-500">
            Enter full years, for example 2. Leave it blank to hide this from your profile.
          </span>
        </label>
        {(["highlights", "languages"] as const).map((key) => (
          <label key={key} className="visual-field">
            {key === "highlights"
              ? "Highlights — one per line"
              : "Languages — one per line"}
            <textarea
              rows={3}
              value={lines(data.profileSettings[key])}
              onChange={(e) => setting(key, e.target.value)}
            />
          </label>
        ))}
      </>
    );
  if (section === "contact")
    return (
      <>
        {field("phone", "Phone number", false, "tel")}
        {field("email", "Email address", false, "email")}
        {["website", "facebook", "instagram", "youtube"].map((key) =>
          field(
            key,
            `${key.charAt(0).toUpperCase() + key.slice(1)} URL`,
            false,
            "url",
          ),
        )}
        <label className="visual-field">
          TikTok profile link
          <input
            type="text"
            inputMode="url"
            autoCapitalize="none"
            spellCheck={false}
            placeholder="https://www.tiktok.com/@yourbusiness"
            value={data.profileSettings.tiktok || ""}
            onChange={(e) => setting("tiktok", e.target.value)}
          />
        </label>
        <label className="visual-field">
          WhatsApp number
          <input
            type="tel"
            value={data.profileSettings.whatsapp || ""}
            onChange={(e) => setting("whatsapp", e.target.value)}
          />
        </label>
      </>
    );
  if (section === "location")
    return (
      <>
        {field("address", "Street address", true)}
        {field("city", "City")}
        {field("district", "District")}
        {field("province", "Province")}
        <IslandWideServiceField checked={data.profileSettings.servesIslandWide === true} onChange={(value) => setting("servesIslandWide", value)} />
        {field("zipCode", "Postal code")}
        {field("googleMapLocation", "Google Maps embed URL", false, "url")}
        <p className="text-xs text-slate-500">
          Paste the HTTPS URL from the map embed, not the iframe code.
        </p>
      </>
    );
  if (section === "policies")
    return (
      <>
        {[
          ["bookingPolicy", "Booking policy"],
          ["cancellationPolicy", "Cancellation policy"],
          ["paymentPolicy", "Payment policy"],
        ].map(([key, label]) => (
          <label key={key} className="visual-field">
            {label}
            <textarea
              rows={4}
              value={data.profileSettings.policies?.[key] || ""}
              onChange={(e) =>
                setting("policies", {
                  ...data.profileSettings.policies,
                  [key]: e.target.value,
                })
              }
            />
          </label>
        ))}
        <p className="text-xs text-slate-500">
          Use your own terms. Saving updates these policies on your page.
        </p>
      </>
    );
  if (section === "faq") {
    const faqs = data.profileSettings.faqs || [];
    return (
      <>
        {faqs.map((faq, i) => (
          <div key={i} className="rounded-xl border p-3 space-y-3">
            <label className="visual-field">
              Question {i + 1}
              <input
                value={faq.question}
                onChange={(e) =>
                  setting(
                    "faqs",
                    faqs.map((v, j) =>
                      j === i ? { ...v, question: e.target.value } : v,
                    ),
                  )
                }
              />
            </label>
            <label className="visual-field">
              Answer
              <textarea
                rows={3}
                value={faq.answer}
                onChange={(e) =>
                  setting(
                    "faqs",
                    faqs.map((v, j) =>
                      j === i ? { ...v, answer: e.target.value } : v,
                    ),
                  )
                }
              />
            </label>
            <button
              type="button"
              className="visual-remove"
              onClick={() =>
                setting(
                  "faqs",
                  faqs.filter((_, j) => j !== i),
                )
              }
            >
              <Trash2 size={14} />
              Remove question {i + 1}
            </button>
          </div>
        ))}
        <button
          type="button"
          className="business-subtle-button"
          onClick={() =>
            setting("faqs", [...faqs, { question: "", answer: "" }])
          }
        >
          <Plus size={14} />
          Add question
        </button>
      </>
    );
  }
  if (section === "features") {
    const groups = data.profileSettings.features || [];
    return (
      <>
        {groups.map((group, i) => (
          <div key={i} className="space-y-3 rounded-xl border p-3">
            <label className="visual-field">
              Group name
              <input
                value={group.groupName}
                onChange={(e) =>
                  setting(
                    "features",
                    groups.map((v, j) =>
                      j === i ? { ...v, groupName: e.target.value } : v,
                    ),
                  )
                }
              />
            </label>
            <label className="visual-field">
              Features — one per line
              <textarea
                rows={4}
                value={group.features.join("\n")}
                onChange={(e) =>
                  setting(
                    "features",
                    groups.map((v, j) =>
                      j === i
                        ? { ...v, features: e.target.value.split("\n") }
                        : v,
                    ),
                  )
                }
              />
            </label>
            <button
              type="button"
              className="visual-remove"
              onClick={() =>
                setting(
                  "features",
                  groups.filter((_, j) => j !== i),
                )
              }
            >
              <Trash2 size={14} />
              Remove group
            </button>
          </div>
        ))}
        <button
          type="button"
          className="business-subtle-button"
          onClick={() =>
            setting("features", [...groups, { groupName: "", features: [] }])
          }
        >
          <Plus size={14} />
          Add feature group
        </button>
      </>
    );
  }
  if (section === "hours")
    return (
      <>
        <OpenAroundTheClockField checked={data.profileSettings.openAroundTheClock === true} onChange={(value) => setting("openAroundTheClock", value)} />
        {data.profileSettings.openAroundTheClock !== true && [
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
          "Friday",
          "Saturday",
          "Sunday",
        ].map((day) => {
          const row = data.profileSettings.hours?.find(
            (item) => item.day === day,
          ) || { day, isClosed: false, openTime: "", closeTime: "" };
          const update = (value: Partial<typeof row>) =>
            setting("hours", [
              ...(data.profileSettings.hours || []).filter(
                (item) => item.day !== day,
              ),
              { ...row, ...value },
            ]);
          return (
            <div key={day} className="space-y-2 rounded-xl border p-3">
              <div className="flex justify-between">
                <span className="text-sm font-medium">{day}</span>
                <label className="flex gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={row.isClosed}
                    onChange={(e) => update({ isClosed: e.target.checked })}
                  />
                  Closed
                </label>
              </div>
              {!row.isClosed && (
                <div className="grid grid-cols-2 gap-2">
                  <label className="visual-field">
                    Opens
                    <input
                      type="time"
                      value={row.openTime}
                      onChange={(e) => update({ openTime: e.target.value })}
                    />
                  </label>
                  <label className="visual-field">
                    Closes
                    <input
                      type="time"
                      value={row.closeTime}
                      onChange={(e) => update({ closeTime: e.target.value })}
                    />
                  </label>
                </div>
              )}
            </div>
          );
        })}
      </>
    );
  if (section === "gallery")
    return (
      <>
        <p className="text-xs text-slate-500">
          Add or remove one photo/video at a time, then save. No public changes
          happen before saving.
        </p>
        {!galleryPending && upload("gallery", "Add a photo or video", true)}
        {data.galleries.map((item) => (
          <div
            key={item.id}
            className="flex items-center gap-3 rounded-xl border p-2"
          >
            {item.type === "VIDEO" ? (
              <video
                src={item.url}
                className="h-16 w-20 rounded-lg object-cover"
              />
            ) : (
              <img
                src={item.url}
                alt="Gallery item"
                className="h-16 w-20 rounded-lg object-cover"
              />
            )}
            <span className="flex-1 text-xs">
              {item.id === "__new__"
                ? "Unsaved upload"
                : item.type === "VIDEO"
                  ? "Video"
                  : "Photo"}
            </span>
            {!galleryPending && (
              <button
                type="button"
                className="visual-remove"
                onClick={() => removePhoto(item.id)}
              >
                Remove
              </button>
            )}
          </div>
        ))}
      </>
    );
  if (section === "packages") {
    const copy = serviceCardCopy(data);
    const service = data.packages.find((item) => item.id === serviceId);
    const update = (patch: Partial<Service>) =>
      setData({
        ...data,
        packages: data.packages.map((item) =>
          item.id === serviceId ? { ...item, ...patch } : item,
        ),
      });
    return (
      <>
        <label className="visual-field">
          Choose a {copy.singular}
          <select
            value={serviceId}
            onChange={(e) => selectService(e.target.value)}
          >
            <option value="">Choose…</option>
            {data.packages.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name || `New ${copy.singular}`}
                {item.status !== "ACTIVE" ? " (hidden)" : ""}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          className="business-subtle-button"
          onClick={() => selectService("__new__")}
        >
          <Plus size={14} />
          {copy.add}
        </button>
        {service && (
          <>
            {(["name", "description", "duration"] as const).map((key) => (
              <label key={key} className="visual-field">
                {key === "name"
                  ? "Title"
                  : key === "description"
                    ? "Description"
                    : "Duration"}
                <textarea
                  rows={key === "description" ? 3 : 1}
                  placeholder={
                    key === "name"
                      ? copy.example
                      : key === "description"
                        ? copy.description
                        : "Optional"
                  }
                  value={service[key]}
                  onChange={(e) => update({ [key]: e.target.value })}
                />
              </label>
            ))}
            <label className="visual-field">
              Price (LKR) — optional
              <input
                type="number"
                min="0"
                step="0.01"
                placeholder="Leave blank for price on request"
                value={service.price === 0 ? "" : service.price}
                onChange={(e) => update({ price: e.target.value })}
              />
            </label>
            <p className="text-xs text-slate-500">
              Leave blank or enter zero for “Price on request”. Customers will
              enquire instead of checking out.
            </p>
            {upload("serviceImage", "Photo")}
            <label className="visual-field">
              What’s included — one per line
              <textarea
                rows={4}
                value={service.features.join("\n")}
                onChange={(e) =>
                  update({ features: e.target.value.split("\n") })
                }
              />
            </label>
            <label className="visual-field">
              Visibility
              <select
                value={service.status}
                onChange={(e) => update({ status: e.target.value })}
              >
                <option value="ACTIVE">Show on my page</option>
                <option value="INACTIVE">Hide from my page</option>
                <option value="ARCHIVED">Archived</option>
              </select>
            </label>
          </>
        )}
      </>
    );
  }
  return null;
}
