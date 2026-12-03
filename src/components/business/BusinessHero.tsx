"use client";

import { FullBusinessProfile } from "@/types/business-profile";
import { Building2, Star, MapPin } from "lucide-react";
import { useState, type ReactNode } from "react";
import { profileBannerFrame, vendorCoverStyle } from "@/lib/vendor-cover-frame";

interface BusinessHeroProps {
  business: FullBusinessProfile;
  contact?: ReactNode;
}

export function BusinessHero({ business, contact }: BusinessHeroProps) {
  const categories = business.categoryNames?.length ? business.categoryNames : [business.categoryName];
  const location = [business.location.city, business.location.district].filter(Boolean).join(", ");
  const [failedImages, setFailedImages] = useState<ReadonlySet<string>>(() => new Set());
  const customBanner = business.profileBannerImage;
  const banner = [customBanner, business.coverImage].find((url) => url && !failedImages.has(url));
  return (
    <div className="business-profile-hero bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-100 mb-8">
      {/* Cover Image */}
      {banner && <div data-testid="profile-banner" className="relative aspect-[2/1] w-full overflow-hidden bg-[#ece7de] lg:aspect-[4/1]">
        <img
          key={banner}
          src={banner}
          alt={`${business.name} Cover`}
          className="absolute inset-0 size-full"
          style={vendorCoverStyle(profileBannerFrame(banner === customBanner ? business.profileBannerFrame : undefined))}
          onError={() => setFailedImages((previous) => new Set([...previous, banner]))}
        />
      </div>}

      {/* Main Info Section */}
      <div className={`@container/profile relative px-4 sm:px-6 md:px-10 ${contact ? "py-5 sm:py-7" : "pt-6 pb-6 md:pb-10"}`}>
        <div className={`min-w-0 ${contact ? "grid items-start gap-4 @min-[48rem]/profile:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] @min-[48rem]/profile:gap-6 @min-[54rem]/profile:grid-cols-[minmax(0,1fr)_minmax(0,1.75fr)]" : ""}`}>
          <div className="flex min-w-0 items-start gap-3.5 sm:gap-5">
              <span className="grid size-15 shrink-0 place-items-center overflow-hidden rounded-xl border border-[#e9e2d6] bg-white p-1.5 shadow-sm sm:size-20">
                {business.logo ? (
                  <img src={business.logo} alt="" className="size-full rounded-lg object-contain" />
                ) : <Building2 className="size-6 text-[#718274]" aria-hidden="true" />}
              </span>
            <div className="min-w-0 flex-1">
              <h1 className={`mb-2 break-words text-2xl leading-tight font-bold [overflow-wrap:anywhere] md:text-4xl ${contact ? "text-[#263f34] max-sm:tracking-tight" : "text-slate-900"}`}>
                {business.name}
              </h1>
              {categories.length > 0 && (
                <div aria-label="Business categories" className="mb-2.5 flex flex-wrap gap-1.5">
                  {categories.map((name) => (
                    <span
                      key={name}
                      className={contact ? "max-w-full break-words rounded-md bg-[#f4efe5] px-2 py-1 text-xs font-medium text-[#5f4d36] [overflow-wrap:anywhere]" : "rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-950"}
                    >
                      {name}
                    </span>
                  ))}
                </div>
              )}
              <div className="flex flex-col gap-2 text-sm font-medium text-slate-500 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-4">
                {location && (
                  <span className="flex min-w-0 items-start gap-1.5">
                    <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                    <span className="break-words [overflow-wrap:anywhere]">{location}</span>
                  </span>
                )}
                {business.servesIslandWide && <span className="w-fit rounded-md bg-[#edf2eb] px-2 py-1 text-xs font-semibold text-[#355746]">Serves island-wide</span>}
                {business.reviewCount > 0 && (
                  <span className="flex items-center gap-1.5 text-[#755725]">
                    <Star className="size-4 shrink-0 fill-current" aria-hidden="true" />
                    {business.rating} ({business.reviewCount} {business.reviewCount === 1 ? "review" : "reviews"})
                  </span>
                )}
              </div>
            </div>
          </div>

          {contact}
        </div>
      </div>
    </div>
  );
}
