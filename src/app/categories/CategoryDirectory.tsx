"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Layers3, Landmark, Camera, Sparkles, Scissors, Shirt, ShoppingBag, Gem, Flower2, Utensils, CakeSlice, MailOpen, Music, Car, CalendarHeart, ScrollText, Tent, HeartHandshake, ChevronDown, ChevronRight, Search, ArrowRight, MapPin, BookOpen } from "lucide-react";
import api from "@/lib/api";
import { discoveryCategoryRoots, type BusinessCategory } from "@/lib/categories";
import { Navbar } from "@/components/home/Navbar";
import { Footer } from "@/components/home/Footer";

import styles from "./directory.module.css";

const icons = [
  Landmark, Camera, Sparkles, Scissors, Shirt, ShoppingBag, Gem, Flower2,
  Utensils, CakeSlice, MailOpen, Music, Car, CalendarHeart, ScrollText, Tent, HeartHandshake,
];

function serviceIcon(slug: string) {
  const code = /^mc(\d{3})-/.exec(slug);
  return code ? icons[Number(code[1]) - 1] ?? Layers3 : Layers3;
}

type Branch = { root: BusinessCategory; children: { item: BusinessCategory; leaves: BusinessCategory[] }[] };

function ServiceCard({ branch: { root, children }, searching }: { branch: Branch; searching: boolean }) {
  const Icon = serviceIcon(root.slug);
  const [expanded, setExpanded] = useState(false);
  const showAll = expanded || searching;
  return (
    <section className={styles.card}>
      <Link prefetch={false} href={`/c/${root.slug}`} className={styles.title}>
        <span><Icon size={24} strokeWidth={1.6} aria-hidden /></span>
        <h2>{root.name}</h2>
        <ArrowUpRight size={18} aria-hidden />
      </Link>
      <div className={styles.list}>
        {children.map(({ item, leaves }, index) => (
          <div key={item.id} hidden={!showAll && index >= 3}>
            {leaves.length ? (
              <details open={searching || undefined}>
                <summary>{item.name}<ChevronDown size={16} aria-hidden /></summary>
                <Link prefetch={false} href={`/c/${item.slug}`}>View all {item.name}</Link>
                {leaves.map(leaf => (
                  <Link key={leaf.id} prefetch={false} href={`/c/${leaf.slug}`}>{leaf.name}</Link>
                ))}
              </details>
            ) : (
              <Link prefetch={false} href={`/c/${item.slug}`}>{item.name}<ChevronRight size={15} aria-hidden /></Link>
            )}
          </div>
        ))}
      </div>
      {children.length > 3 && !searching && (
        <button type="button" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
          {expanded ? "Show fewer" : `Show all ${children.length} services`} <ChevronDown size={15} aria-hidden />
        </button>
      )}
    </section>
  );
}

export default function CategoryDirectory({ initial }: { initial: BusinessCategory[] | null }) {
  const [categories, setCategories] = useState<BusinessCategory[]>(initial ?? []);
  const [loading, setLoading] = useState(initial === null);
  const [error, setError] = useState(false);
  const loadCategories = useCallback(() => {
    return api
      .get("/business-categories")
      .then(({ data }) => {
        if (!Array.isArray(data)) throw new Error('Invalid category response');
        setCategories(data);
        setError(false);
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);
  useEffect(() => { if (!initial) void loadCategories(); }, [initial, loadCategories]);
  const [query, setQuery] = useState("");
  const term = query.trim().toLowerCase();
  const { main } = discoveryCategoryRoots(categories, true);
  const matches = (item: BusinessCategory) => item.name.toLowerCase().includes(term);
  const groups = new Map<string, BusinessCategory[]>();
  for (const item of categories) {
    if (!item.parentId || (item.status && item.status !== "ACTIVE")) continue;
    const siblings = groups.get(item.parentId) ?? [];
    siblings.push(item);
    groups.set(item.parentId, siblings);
  }
  const branches = main.map(root => ({
    root,
    children: (groups.get(root.id) ?? []).map(item => ({
      item,
      leaves: groups.get(item.id) ?? [],
    })).filter(({item, leaves}) => matches(root) || matches(item) || leaves.some(matches)),
  })).filter(({root, children}) => matches(root) || children.length);
  const searchHref = term ? `/search?q=${encodeURIComponent(query.trim())}` : "/search";
  return (
    <div className={styles.page}>
      <Navbar solid simple />
      <main className="wedding-typography">
        <header className={styles.hero}>
          <p>Wedding services in Sri Lanka</p>
          <h1>Find your <em>wedding team</em></h1>
          <span>Explore services from venues and photography to bridal wear and catering.</span>
          <form action="/search" role="search">
            <Search aria-hidden size={19} />
            <input type="search" name="q" aria-label="Search wedding services" placeholder="Try photography, cakes or flowers"
              maxLength={120} value={query} onChange={e => setQuery(e.target.value)} />
            <button type="submit">Find vendors <ArrowRight size={17} aria-hidden /></button>
          </form>
        </header>
        <div className={styles.directory}>
          <div className={styles.bar}>
            <strong aria-live="polite">{term ? "Matching services" : "Browse by service"} {!loading && !error && <span>{branches.length}</span>}</strong>
            <Link href="/locations"><MapPin size={16} aria-hidden /> Browse by district</Link>
          </div>
          {loading && <p role="status">Loading categories…</p>}
          {error && (
            <div role="alert" className={styles.notice}>
              <p>We couldn’t load categories. Please try again.</p>
              <button disabled={loading} onClick={() => { setLoading(true); setError(false); void loadCategories(); }}>Try again</button>
            </div>
          )}
          {!loading && !error && !branches.length && (
            <div className={styles.notice}>
              {term ? <>
                <p>No service names match “{query.trim()}”.</p>
                <Link href={searchHref}>Search vendor profiles</Link>
                <button onClick={() => setQuery("")}>Clear search</button>
              </> : "No categories are available yet. Please check back soon."}
            </div>
          )}
          <div className={styles.grid}>
            {branches.map(branch => <ServiceCard key={branch.root.id} branch={branch} searching={!!term} />)}
          </div>
          <Link className={styles.guide} href="/blog/choosing-wedding-vendors-sri-lanka">
            <BookOpen size={20} aria-hidden /> How to compare vendor quotes <ArrowRight size={16} aria-hidden />
          </Link>
        </div>
      </main>
      <Footer gold />
    </div>
  );
}
