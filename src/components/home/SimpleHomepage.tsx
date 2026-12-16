"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Combobox } from "@base-ui/react/combobox";
import {
  ArrowRight,
  Building2,
  Camera,
  Car,
  ChevronDown,
  Flower2,
  Sparkles,
  Utensils,
} from "lucide-react";
import api from "@/lib/api";
import { discoveryCategoryRoots, type BusinessCategory } from "@/lib/categories";
import { homeCategories } from "@/lib/home-categories";
import { useSiteMedia, fallbackImage } from "@/lib/site-media";
import { MarketplaceVendorCard, type VendorCardProps } from "@/components/discovery/VendorCard";
import { Perahera } from "./Perahera";
import styles from "./SimpleHomepage.module.css";

const heroFallback =
  "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?q=80&w=2069&auto=format&fit=crop";
const popular = [
  {
    name: "Venues & halls",
    slug: "venues-locations",
    icon: Building2,
    color: "bg-[#eaf0e7] text-[#47634d]",
  },
  {
    name: "Photo & video",
    slug: "photography-media",
    icon: Camera,
    color: "bg-[#f5e9e5] text-[#95675d]",
  },
  {
    name: "Salons & makeup",
    slug: "hair-beauty-grooming",
    icon: Sparkles,
    color: "bg-[#f1e9f0] text-[#8b6580]",
  },
  {
    name: "Flowers & decor",
    slug: "floral-event-styling",
    icon: Flower2,
    color: "bg-[#edf0df] text-[#687545]",
  },
  {
    name: "Catering & cakes",
    slug: "cakes-pastries-catering",
    icon: Utensils,
    color: "bg-[#f7edda] text-[#977427]",
  },
  {
    name: "Wedding cars",
    slug: "wedding-cars",
    icon: Car,
    color: "bg-[#e7edf1] text-[#55717f]",
  },
];
type Vendor = VendorCardProps["business"];
const HOME_VENDOR_LIMIT = 4;
const vendorGridClass = "grid gap-5 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4";

function useScrollReveal() {
  const ref = useRef<HTMLElement>(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const section = ref.current;
    if (!section || typeof IntersectionObserver === "undefined" ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // Leave sections already on screen alone; only animate as they enter view.
    const { top, bottom } = section.getBoundingClientRect();
    if (top < window.innerHeight && bottom > 0) return;

    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      if (!section.contains(document.activeElement) &&
          !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        setRevealed(true);
      }
    }, { rootMargin: "0px 0px -20px 0px" });

    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  return [ref, revealed] as const;
}

const allServices = { label: "All services", slug: "" };
const fallbackServices = [allServices, ...homeCategories];
type Service = { label: string; slug: string };
const matchesService = (item: Service, query: string) =>
  item.label.toLowerCase().startsWith(query.trim().toLowerCase());

function ServicePicker({
  services,
  value,
  text,
  onChange,
  onType,
}: {
  services: Service[];
  value: Service | null;
  text: string;
  onChange: (value: Service | null) => void;
  onType: (value: string) => void;
}) {
  return (
    <Combobox.Root
      items={services}
      value={value}
      inputValue={text}
      onValueChange={(next, { reason }) => {
        if (reason === "item-press") onChange(next);
      }}
      onInputValueChange={(next, { reason }) => {
        // Closing suggestions also clears Base UI's internal filter. Keep the
        // user's actual search text until they edit it or select a category.
        if (reason === "input-change") onType(next);
      }}
      itemToStringLabel={(item) => item.label}
      itemToStringValue={(item) => item.slug}
      filter={matchesService}
    >
      <div className="flex items-center gap-1">
        <Combobox.Input
          id="simple-service"
          placeholder="e.g. Bridal makeup"
          enterKeyHint="search"
          maxLength={120}
          className="mt-1 h-8 w-full min-w-0 bg-transparent text-base text-[#29382d] outline-none placeholder:text-[#828980]"
        />
        <Combobox.Trigger
          type="button"
          aria-label="Show service categories"
          className="grid size-9 shrink-0 place-items-center rounded-lg text-[#5e6d5a] hover:bg-[#eaf0e7]"
        >
          <ChevronDown className="size-4" aria-hidden="true" />
        </Combobox.Trigger>
      </div>
      <Combobox.Portal>
        <Combobox.Positioner
          align="start"
          side="top"
          sideOffset={10}
          className={`z-50 w-[max(var(--anchor-width),15rem)] max-w-[var(--available-width)] ${services.some((item) => matchesService(item, text)) ? "" : "pointer-events-none"}`}
        >
          <Combobox.Popup className="overflow-hidden rounded-xl border border-[#e6e0d3] bg-white shadow-lg">
            <Combobox.Empty className="px-4 py-3 text-sm text-[#5e6d5a] empty:hidden">
              No matching categories. Press Enter to search by keyword.
            </Combobox.Empty>
            <Combobox.List className="max-h-[min(18rem,var(--available-height))] overflow-y-auto overscroll-contain p-1 empty:hidden">
              {(item: Service) => (
                <Combobox.Item
                  key={item.slug}
                  value={item}
                  className="flex min-h-11 cursor-pointer items-center rounded-lg px-3 py-2 text-sm text-[#29382d] data-highlighted:bg-[#eaf0e7] data-selected:font-semibold"
                >
                  {item.label}
                </Combobox.Item>
              )}
            </Combobox.List>
          </Combobox.Popup>
        </Combobox.Positioner>
      </Combobox.Portal>
    </Combobox.Root>
  );
}

function SimpleHero({ torana }: { torana: boolean }) {
  const router = useRouter();
  const { media } = useSiteMedia();
  const [service, setService] = useState<Service | null>(null);
  const [services, setServices] = useState<Service[]>(fallbackServices);
  const [searchText, setSearchText] = useState("");
  const [location, setLocation] = useState("");
  useEffect(() => {
    let current = true;
    api.get<BusinessCategory[]>("/business-categories").then(({ data }) => {
      if (!current || !Array.isArray(data)) return;
      const { main, ready } = discoveryCategoryRoots(data);
      if (ready) setServices([allServices, ...main.map(({ name, slug }) => ({ label: name, slug }))]);
    }).catch(() => { /* Keep the existing suggestions when the API is unavailable. */ });
    return () => { current = false; };
  }, []);
  function search(event: React.FormEvent) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (service?.slug) params.set("categorySlug", service.slug);
    else if (searchText.trim()) params.set("q", searchText.trim());
    if (location.trim()) params.set("city", location.trim());
    router.push(params.size ? `/search?${params.toString()}` : "/search");
  }
  return (
    <section
      aria-labelledby="simple-hero-title"
      className={`${styles.hero} relative isolate bg-[#fffaf1] px-5 py-10 sm:px-8 sm:py-14`}
    >
      <div className="mx-auto max-w-[1120px]">
        <div className="relative z-[2] order-1">
          <p className="mb-4 text-xs font-semibold tracking-[.16em] uppercase text-[#815624]">
            Weddings & events in Sri Lanka
          </p>
          <h1
            id="simple-hero-title"
            className="text-[clamp(1.85rem,5.6vw,4.25rem)] leading-[1.08] text-[#392519]"
          >
            Find wedding vendors{" "}
            <span className="italic text-[#875e26] max-sm:block">in Sri Lanka.</span>
          </h1>
          <p className={`${styles.intro} mt-5 text-sm leading-relaxed text-[#64554d] sm:text-lg`}>
            Compare <span>services, photos and prices</span> by district.<br />
            <span>Contact vendors directly</span> to confirm your wedding date.
          </p>
        </div>
        <form
          aria-label="Find wedding vendors"
          onSubmit={search}
          className="relative z-[2] mt-7 grid gap-2 rounded-2xl border border-[#e6d7c6] p-2 md:grid-cols-[1fr_1fr_.75fr] md:gap-3 md:p-3"
        >
          <div className="flex min-w-0 items-center gap-3 rounded-xl bg-[#f8efef] px-4 py-2 focus-within:ring-2 focus-within:ring-[#9d865b]">
            <div className="min-w-0 flex-1">
              <label
                htmlFor="simple-service"
                className="block text-[13px] font-semibold text-[#402b25]"
              >
                Vendor name, keyword or category
              </label>
              <ServicePicker
                services={services}
                value={service}
                text={searchText}
                onChange={(category) => {
                  setService(category);
                  setSearchText(category?.slug ? category.label : "");
                }}
                onType={(text) => {
                  setService(null);
                  setSearchText(text);
                }}
              />
            </div>
          </div>
          <div className="flex min-w-0 items-center gap-3 rounded-xl bg-[#f8efef] px-4 py-2 focus-within:ring-2 focus-within:ring-[#9d865b]">
            <div className="min-w-0 flex-1">
              <label
                htmlFor="simple-location"
                className="block text-[13px] font-semibold text-[#402b25]"
              >
                Which town or district?
              </label>
              <input
                id="simple-location"
                value={location}
                maxLength={120}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Walasmulla"
                className="mt-1 h-8 w-full min-w-0 bg-transparent text-base text-[#29382d] outline-none placeholder:text-[#828980]"
              />
            </div>
          </div>
          <button
            type="submit"
            className="flex min-h-14 items-center justify-center gap-2 rounded-xl bg-[#803d52] px-7 text-base font-semibold text-white transition-colors hover:bg-[#682c40] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#96763b]"
          >
            Find Vendors <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </form>
        <Perahera torana={torana} />
        {media.heroImage && (
          <img src={media.heroImage} alt="A beautifully arranged wedding celebration"
            loading="lazy" className="mt-10 h-44 w-full rounded-2xl object-cover sm:h-64"
            onError={(event) => fallbackImage(event, heroFallback)} />
        )}
      </div>
    </section>
  );
}

function SimpleVendors({ initial }: { initial?: Vendor[] }) {
  const [vendorRef, vendorsRevealed] = useScrollReveal();
  const [vendors, setVendors] = useState<Vendor[]>(initial ?? []);
  const [loading, setLoading] = useState(!initial);
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    api
      .get<{ data: Vendor[] }>(`/discovery/search?sortBy=NEWEST&limit=${HOME_VENDOR_LIMIT}`, {
        signal: controller.signal,
      })
      .then(({ data }) => {
        if (!Array.isArray(data.data)) throw new Error("Invalid response");
        if (active)
          setVendors(
            data.data
              .filter(
                (item) =>
                  typeof item?.id === "string" &&
                  typeof item?.name === "string",
              )
              .slice(0, HOME_VENDOR_LIMIT),
          );
      })
      .catch(() => {
        if (active && !initial?.length) setError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
      controller.abort();
    };
  }, [retry, initial]);
  return (
    <section
      ref={vendorRef}
      aria-labelledby="simple-vendors-title"
      className={`${styles.vendors} bg-[#faf8f5] px-5 py-10 sm:px-8 sm:py-14`}
    >
      <div className={`mx-auto max-w-6xl ${vendorsRevealed ? styles.reveal : ""}`} data-scroll-reveal={vendorsRevealed ? "played" : "idle"}>
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2
              id="simple-vendors-title"
              className="text-3xl font-semibold text-[#294737] sm:text-4xl"
            >
              Meet our vendors
            </h2>
            <p className="mt-2 text-sm text-[#74776e]">
              Explore their work and get in touch.
            </p>
          </div>
          <Link
            href="/search"
            className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#355746] hover:underline"
          >
            View all vendors{" "}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
        {loading ? (
          <div
            role="status"
            aria-label="Loading vendors"
            className={vendorGridClass}
          >
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className={`h-72 animate-pulse rounded-2xl bg-[#e9e9e1] ${item === 4 ? "hidden xl:block" : item === 3 ? "hidden md:block" : item === 2 ? "hidden sm:block" : ""}`}
              />
            ))}
          </div>
        ) : error ? (
          <div
            role="alert"
            className="rounded-xl border bg-white p-6 text-sm text-slate-600"
          >
            <p>We couldn&apos;t load vendors right now.</p>
            <button
              onClick={() => {
                setLoading(true);
                setError(false);
                setRetry((value) => value + 1);
              }}
              className="mt-3 min-h-11 font-semibold text-[#355746] underline"
            >
              Try again
            </button>
          </div>
        ) : vendors.length ? (
          <div
            data-testid="homepage-vendor-grid"
            className={vendorGridClass}
          >
            {vendors.map((vendor) => (
              <MarketplaceVendorCard key={vendor.id} business={vendor} />
            ))}
          </div>
        ) : (
          <p className="rounded-xl border bg-white p-6 text-sm text-[#697461]">
            More vendor profiles are coming soon. You can explore all services
            above.
          </p>
        )}
      </div>
    </section>
  );
}

export function SimpleHomepage({ initialVendors, torana = false }: { initialVendors?: Vendor[]; torana?: boolean }) {
  const { media } = useSiteMedia();
  const [servicesRef, servicesRevealed] = useScrollReveal();
  return (
    <>
      <SimpleHero torana={torana} />
      <section
        ref={servicesRef}
        id="categories"
        aria-labelledby="simple-services-title"
        className={`${styles.services} scroll-mt-24 bg-white px-5 py-10 sm:px-8 sm:py-14`}
      >
        <div className={`mx-auto max-w-6xl ${servicesRevealed ? styles.reveal : ""}`} data-scroll-reveal={servicesRevealed ? "played" : "idle"}>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <h2
              id="simple-services-title"
              className="text-3xl font-semibold text-[#294737] sm:text-4xl"
            >
              Popular services
            </h2>
            <Link
              href="/categories"
              className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#355746] hover:underline"
            >
              View all services{" "}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <div className={`${styles.choices} grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6`}>
            {popular.map(({ name, slug, icon: Icon, color }) => (
              <Link
                key={slug}
                href={`/search?categorySlug=${slug}`}
                className="flex min-h-32 flex-col items-center justify-center gap-3 rounded-2xl border border-[#e8e8df] px-3 py-5 text-center transition-colors hover:border-[#baa477] hover:bg-[#faf9f4] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#96763b]"
              >
                <span
                  className={`flex h-12 w-12 items-center justify-center rounded-full ${color}`}
                >
                  {media.categoryImages?.[slug] ? (
                    <img
                      src={media.categoryImages[slug]}
                      alt=""
                      className="h-12 w-12 rounded-full object-cover"
                      loading="lazy"
                      onError={(event) =>
                        fallbackImage(event, "/images/brand/nakathata-logo.jpg")
                      }
                    />
                  ) : (
                    <Icon className="h-6 w-6" aria-hidden="true" />
                  )}
                </span>
                <span className="text-sm font-medium text-[#465443]">
                  {name}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <SimpleVendors initial={initialVendors} />
      <section
        aria-labelledby="simple-vendor-invitation"
        className={`${styles.invite} bg-white px-5 py-8 sm:px-8 sm:py-10`}
      >
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-5 rounded-2xl bg-[#eaf0e7] px-6 py-7 sm:flex-row sm:items-center sm:px-8">
          <div>
            <h2
              id="simple-vendor-invitation"
              className="text-2xl font-semibold text-[#294737]"
            >
              Own a wedding business?
            </h2>
            <p className="mt-1 text-sm text-[#6b7665]">
              Help customers discover your services.
            </p>
          </div>
          <Link
            href="/vendor/register"
            className="inline-flex min-h-12 shrink-0 items-center gap-2 rounded-xl border border-[#a2b199] bg-white px-5 text-sm font-semibold text-[#355746] hover:bg-[#fafcf8]"
          >
            List your business{" "}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </>
  );
}
