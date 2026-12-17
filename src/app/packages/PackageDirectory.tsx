"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Gift, MapPin, Search, X } from "lucide-react";
import api from "@/lib/api";
import { fallbackImage, useSiteMedia } from "@/lib/site-media";
import styles from "./packages.module.css";

type Package = {
  id: string;
  name: string;
  price: number;
  image?: string;
  features?: string[];
  business: {
    id: string;
    name: string;
    city?: string;
    coverImage?: string;
    category?: { name: string };
    profileSettings?: { seo?: { slug?: string } };
  };
};

const batch = 24;
const placeholder = "/images/hero/nakathata-coastal-wedding-v1.png";

export function PackageDirectory() {
  const { media } = useSiteMedia();
  const [items, setItems] = useState<Package[]>([]);
  const [limit, setLimit] = useState(batch);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [attempt, setAttempt] = useState(0);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("new");

  useEffect(() => {
    const controller = new AbortController();
    api.get<Package[]>("/discovery/packages", { params: { limit: limit + 1 }, signal: controller.signal })
      .then(({ data }) => {
        if (controller.signal.aborted) return;
        setItems(data);
        setState("ready");
      })
      .catch(() => { if (!controller.signal.aborted) setState("error"); });
    return () => controller.abort();
  }, [limit, attempt]);

  const term = query.trim().toLowerCase();
  const results = items.filter(({ name, business }) =>
    [name, business.name, business.city, business.category?.name].some(value => value?.toLowerCase().includes(term))
  );
  if (sort !== "new") {
    results.sort((a, b) => {
      if (!a.price || !b.price) return Number(!a.price) - Number(!b.price);
      return sort === "low" ? a.price - b.price : b.price - a.price;
    });
  }
  const visible = results.slice(0, limit);

  return (
    <section className={styles.wrap} aria-label="Package directory">
      <div className={styles.tools}>
        <label className={styles.search}>
          <Search size={19} />
          <input type="search" aria-label="Search packages" placeholder="Package, vendor, category or town" value={query}
            onChange={event => setQuery(event.target.value)} />
        </label>
        <select aria-label="Sort packages" value={sort} onChange={event => setSort(event.target.value)}>
          <option value="new">Newest first</option>
          <option value="low">Price: low to high</option>
          <option value="high">Price: high to low</option>
        </select>
      </div>
      <div className={styles.heading}>
        <h2>Exclusive <em>Packages</em></h2>
        <Link href="/search">Find vendors <ArrowRight size={16} /></Link>
      </div>
      <div className={styles.grid}>
        {visible.map(pkg => {
          const vendor = pkg.business;
          const src = pkg.image || vendor.coverImage || media.packageFallbackImage || placeholder;
          return (
            <article key={pkg.id}>
              <Link href={`/business/${vendor.profileSettings?.seo?.slug || vendor.id}`} prefetch={false}>
                <div className={styles.cover}>
                  {/* Vendor images come from multiple upload providers. */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img key={src} src={src} alt="" loading="lazy" onError={event => fallbackImage(event, placeholder)} />
                  <strong>{pkg.price > 0 ? `LKR ${pkg.price.toLocaleString("en-US")}` : "Price on request"}</strong>
                </div>
                <div className={styles.body}>
                  <p className={styles.label}>{vendor.category?.name || "Event service"}</p>
                  <h3>{pkg.name}</h3>
                  <p>{vendor.name}</p>
                  {vendor.city && <p><MapPin size={14} />{vendor.city}</p>}
                  {pkg.features?.slice(0, 2).map((feature, index) => <p key={index}><Check size={15} />{feature}</p>)}
                </div>
                <span>View vendor <ArrowRight size={16} /></span>
              </Link>
            </article>
          );
        })}
      </div>
      <div className={styles.status} aria-live="polite">
        {state === "loading" ? "Loading packages…" : state === "error" ? (
          <>Couldn’t load packages.<button onClick={() => { setState("loading"); setAttempt(attempt + 1); }}>Try again</button></>
        ) : !visible.length && (
          <div className={styles.empty}>
            <Gift size={36} />
            <h3>{items.length ? "No matching packages" : "New packages coming soon"}</h3>
            {items.length ? <button onClick={() => setQuery("")}><X size={15} />Clear search</button> :
              <><p>Tell a vendor about your celebration and ask for a custom quote.</p>
                <Link href="/search">Explore vendors <ArrowRight size={16} /></Link></>}
          </div>
        )}
        {items.length > limit && state === "ready" &&
          <button onClick={() => { setState("loading"); setLimit(limit + batch); }}>Load more packages</button>}
      </div>
    </section>
  );
}
