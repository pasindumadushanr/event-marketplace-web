"use client";

import Link from "next/link";
import { ArrowRight, Star, MapPin, Building2, MessageCircle, Tag } from "lucide-react";
import { fallbackImage } from "@/lib/site-media";
import { vendorCoverStyle, type VendorCoverFrame } from "@/lib/vendor-cover-frame";
import { whatsappEnquiryUrl } from "@/lib/whatsapp";
import { ShortlistButton } from "./ShortlistButton";

export interface VendorCardProps {
  business: {
    id: string;
    name: string;
    coverImage?: string;
    vendorCardCover?: VendorCoverFrame | null;
    logo?: string;
    isVerified: boolean;
    city?: string;
    servesIslandWide?: boolean;
    category?: { name: string };
    categories?: { id: string; name: string }[];
    startingPrice: number;
    rating: number;
    reviewCount: number;
    distanceKm?: number | null;
    whatsapp?: string;
  };
  initialIsFavorite?: boolean;
  onFavoriteChange?: (isFavorite: boolean) => void;
}

export function MarketplaceVendorCard({ business }: Pick<VendorCardProps, "business">) {
  const categories = [...new Set(
    [business.category?.name, ...(business.categories ?? []).map(({ name }) => name)]
      .map((name) => name?.trim())
      .filter((name): name is string => !!name),
  )];
  const [primary = "Wedding & event services", ...additional] = categories;

  return (
    <article className="relative h-full" data-testid="vendor-card">
      <Link
        href={`/business/${encodeURIComponent(business.id)}`}
        aria-label={`View ${business.name}`}
        className="group flex h-full min-w-0 flex-col rounded-2xl border border-[#e6dfd0] bg-[#fffdf9] p-2 shadow-[0_10px_30px_-18px_rgba(42,58,45,.35)] transition-shadow hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#96763b]"
      >
        <div className="relative flex aspect-[5/4] shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#f2eee6]" data-testid="marketplace-vendor-cover">
          {business.coverImage ? (
            <img
              src={business.coverImage}
              alt=""
              loading="lazy"
              className="absolute inset-0 h-full w-full"
              style={vendorCoverStyle(business.vendorCardCover)}
              onError={(event) => fallbackImage(event, "/images/brand/nakathata-logo.jpg")}
            />
          ) : (
            <Building2 className="size-10 text-[#8b9983]" aria-hidden="true" />
          )}
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-3 px-3 pb-2" data-testid="marketplace-vendor-details">
          <div
            className="relative -mt-6 grid size-14 shrink-0 place-items-center overflow-hidden rounded-xl border border-[#e6dfd0] bg-white shadow-md"
            data-testid="marketplace-vendor-logo"
            aria-hidden="true"
          >
            <Building2 className="size-6 text-[#8b9983]" />
            {business.logo && (
              <img
                src={business.logo}
                alt=""
                loading="lazy"
                className="absolute inset-0 size-full bg-white object-contain p-1.5"
                onError={(event) => { event.currentTarget.hidden = true; }}
              />
            )}
          </div>
          <div className="flex min-w-0 items-start gap-1.5" data-testid="marketplace-vendor-categories">
            <span className="inline-flex min-w-0 items-start gap-1.5 rounded-lg bg-[#f6efe1] px-2 py-1 text-xs font-semibold leading-4 text-[#294737]">
              <Tag className="mt-0.5 size-3 shrink-0 text-[#795e2a]" aria-hidden="true" />
              <span className="min-w-0 break-words">{primary}</span>
            </span>
            {additional.length > 0 && (
              <>
                <span title={additional.join(", ")} aria-hidden="true" className="shrink-0 rounded-lg bg-[#f6efe1] px-2 py-1 text-xs font-semibold leading-4 text-[#294737]">
                  +{additional.length}
                </span>
                <span className="sr-only">Also offers {additional.join(", ")}</span>
              </>
            )}
          </div>

          <div className="min-w-0">
            <h3 className="break-words text-lg font-semibold leading-tight text-[#294737]">{business.name}</h3>
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[#5f675d] empty:hidden">
              {business.city && (
                <p className="flex min-w-0 items-center gap-1.5">
                  <MapPin className="size-4 shrink-0 text-[#667760]" aria-hidden="true" />
                  <span className="min-w-0 break-words">{business.city}</span>
                </p>
              )}
              {typeof business.distanceKm === "number" && <p>About {business.distanceKm.toFixed(1)} km away</p>}
              {business.servesIslandWide && <span className="rounded-md bg-[#edf2eb] px-2 py-0.5 text-xs font-semibold text-[#355746]">Serves island-wide</span>}
              {business.rating > 0 && business.reviewCount > 0 && (
                <p className="flex items-center gap-1" aria-label={`${business.rating} out of 5, based on ${business.reviewCount} reviews`}>
                  <Star className="size-3.5 fill-amber-400 text-amber-600" aria-hidden="true" />
                  {business.rating} ({business.reviewCount})
                </p>
              )}
            </div>
          </div>

          <span className="mt-auto inline-flex min-h-11 w-full items-center justify-between gap-2 rounded-xl bg-[#edf2eb] px-3 text-sm font-semibold text-[#355746] transition-colors group-hover:bg-[#e1ebdf]" data-testid="marketplace-vendor-profile-action">
            View profile <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
          </span>
        </div>
      </Link>
      <ShortlistButton businessId={business.id} compact />
    </article>
  );
}

export function VendorCard({
  business,
  initialIsFavorite = false,
  onFavoriteChange,
}: VendorCardProps) {
  const whatsappHref = whatsappEnquiryUrl(business.whatsapp);
  return (
    <article className="group relative block h-full" data-testid="vendor-card">
      <Link
        href={`/business/${business.id}`}
        aria-label={`View ${business.name}`}
        className="absolute inset-0 z-10 rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-700"
      />
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden hover:shadow-lg transition-all duration-300 flex flex-col h-full min-h-[400px]">
        {/* Image Section */}
        <div className="relative h-[220px] w-full bg-slate-100 overflow-hidden shrink-0">
          {business.coverImage ? (
            <img
              src={business.coverImage}
              alt={business.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-slate-200">
              <Building2 className="h-10 w-10 text-slate-400" />
            </div>
          )}

          {/* Favorite Button */}
          <div className="absolute inset-0 z-20 pointer-events-none [&>button]:pointer-events-auto">
            <ShortlistButton
              businessId={business.id}
              compact
              onChange={onFavoriteChange}
            />
          </div>
        </div>

        {/* Details Section */}
        <div className="p-5 flex-1 flex flex-col relative">
          {/* Logo (Floating over edge) */}
          <div className="pointer-events-none absolute -top-10 left-5 h-16 w-16 bg-white rounded-xl shadow-md border border-slate-100 p-1 overflow-hidden z-10 flex items-center justify-center">
            {business.logo ? (
              <img
                src={business.logo}
                alt="Logo"
                className="w-full h-full object-cover rounded-lg"
              />
            ) : (
              <Building2 className="h-6 w-6 text-slate-300" />
            )}
          </div>

          <div className="mt-6 flex flex-col flex-1">
            {typeof business.distanceKm === "number" && (
              <p className="text-xs font-medium text-teal-700 mb-1">
                About {business.distanceKm.toFixed(1)} km away
              </p>
            )}
            <div className="flex items-center justify-between gap-2 mb-1">
              <div className="flex items-center gap-1.5 overflow-hidden">
                <h3 className="text-lg font-bold text-slate-900 truncate">
                  {business.name}
                </h3>
              </div>
              <div className="flex items-center gap-1 shrink-0 bg-slate-50 px-2 py-0.5 rounded-md">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                <span className="text-sm font-semibold text-slate-900">
                  {business.rating > 0 ? business.rating : "New"}
                </span>
                <span className="text-xs text-slate-500">
                  ({business.reviewCount})
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-sm text-slate-500 mb-4">
              <span
                className="font-medium text-slate-700 line-clamp-2"
                title={business.categories
                  ?.map((category) => category.name)
                  .join(" · ")}
              >
                {business.categories?.length
                  ? business.categories
                      .map((category) => category.name)
                      .join(" · ")
                  : business.category?.name || "Vendor"}
              </span>
              {business.city && (
                <>
                  <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
                  <div className="flex items-center gap-1 truncate">
                    <MapPin className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{business.city}</span>
                  </div>
                </>
              )}
              {business.servesIslandWide && <span className="rounded-md bg-[#edf2eb] px-2 py-0.5 text-xs font-semibold text-[#355746]">Serves island-wide</span>}
            </div>

            <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between">
              <span className="text-sm text-slate-500">Packages from</span>
              <span className="font-bold text-slate-900">
                {business.startingPrice > 0
                  ? `LKR ${business.startingPrice.toLocaleString()}`
                  : "Custom"}
              </span>
            </div>
            {whatsappHref && (
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Chat with ${business.name} on WhatsApp`}
                className="relative z-20 mt-4 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-3 py-3 text-sm font-semibold text-white hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
              >
                <MessageCircle
                  className="h-4 w-4 shrink-0"
                  aria-hidden="true"
                />{" "}
                Chat on WhatsApp
              </a>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
