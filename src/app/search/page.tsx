"use client";

import { useState, useEffect, useRef, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import api from "@/lib/api";
import { MarketplaceVendorCard } from "@/components/discovery/VendorCard";
import { Navbar } from "@/components/home/Navbar";
import { Footer } from "@/components/home/Footer";
import { Button } from "@/components/ui/button";
import { SearchX, SlidersHorizontal, LocateFixed, MapPin, Search, RefreshCw } from "lucide-react";
import styles from "./search.module.css";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { CategorySelector } from "@/components/categories/CategorySelector";
import { currentLocation, type Coordinates } from "@/lib/location";

function SearchContent() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") || "";
  const initialCity = searchParams.get("city") || "";
  const [categoryId, setCategoryId] = useState(
    searchParams.get("categoryId") || "",
  );
  const [categorySlug, setCategorySlug] = useState(
    searchParams.get("categorySlug") || "",
  );

  const [businesses, setBusinesses] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Filter States
  const [query, setQuery] = useState(initialQuery);
  const [city, setCity] = useState(initialCity);
  const [sortBy, setSortBy] = useState("NEWEST");
  const [meta, setMeta] = useState<any>(null);
  const [nearby, setNearby] = useState<Coordinates | null>(null);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState("");
  const [searchError, setSearchError] = useState("");
  const requestVersion = useRef(0);

  useEffect(() => {
    const q = searchParams.get("q") || "";
    const c = searchParams.get("city") || "";
    setQuery(q);
    setCity(c);
    const category = searchParams.get("categoryId") || "";
    setCategoryId(category);
    const slug = searchParams.get("categorySlug") || "";
    setCategorySlug(slug);
    setNearby(null);
    setSortBy("NEWEST");
    fetchResults(q, c, "NEWEST", category, slug, 1, null);
  }, [searchParams]);

  const fetchResults = async (
    searchQ = query,
    searchCity = city,
    sort = sortBy,
    selectedCategory = categoryId,
    selectedSlug = categorySlug,
    page = 1,
    position = nearby,
  ) => {
    const version = ++requestVersion.current;
    setIsLoading(true);
    setSearchError("");
    try {
      const params = new URLSearchParams();
      if (searchQ.trim()) params.append("q", searchQ.trim());
      if (searchCity.trim()) params.append("city", searchCity.trim());
      if (sort) params.append("sortBy", sort);
      if (selectedCategory) params.append("categoryId", selectedCategory);
      else if (selectedSlug) params.append("categorySlug", selectedSlug);
      params.append("page", String(page));

      const res = position
        ? await api.post("/discovery/nearby", {
            ...Object.fromEntries(params),
            ...position,
          })
        : await api.get(`/discovery/search?${params.toString()}`);
      if (version !== requestVersion.current) return;
      setBusinesses(res.data.data);
      setMeta(res.data.meta);
    } catch (error) {
      if (version === requestVersion.current) {
        setBusinesses([]);
        setMeta(null);
        setSearchError("Search could not load. Please try again.");
      }
    } finally {
      if (version === requestVersion.current) setIsLoading(false);
    }
  };

  const findNearby = async () => {
    setLocating(true);
    setLocationError("");
    try {
      const position = await currentLocation();
      setNearby(position);
      setCity("");
      setSortBy("DISTANCE");
      await fetchResults(
        query,
        "",
        "DISTANCE",
        categoryId,
        categorySlug,
        1,
        position,
      );
    } catch (error) {
      setLocationError(
        error instanceof Error
          ? error.message
          : "Location unavailable. Please search by city.",
      );
    } finally {
      setLocating(false);
    }
  };

  const clearFilters = () => {
    setQuery("");
    setCity("");
    setCategoryId("");
    setCategorySlug("");
    setNearby(null);
    setSortBy("NEWEST");
    setLocationError("");
    void fetchResults("", "", "NEWEST", "", "", 1, null);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchResults(query, city, sortBy);
  };

  return (
    <div className={styles.page}>
      <Navbar solid simple />
      <main className={styles.directory}>
        <header className={styles.hero}>
          <div>
            <p>Weddings &amp; events in Sri Lanka</p>
            <h1>{query ? `Results for "${query}"` : <>Find <em>wedding vendors</em></>}</h1>
            <span>Explore services, compare profiles and contact vendors directly.</span>
          </div>
        </header>
        <form onSubmit={handleSearchSubmit} className={styles.filters} aria-label="Vendor filters">
          <div className={styles.filterBar}>
            <h2><SlidersHorizontal /> Filters</h2>
            <button type="button" onClick={clearFilters}>Reset filters</button>
          </div>
          <div className={styles.fields}>
              <CategorySelector
                forDiscovery
                value={categoryId}
                slug={categorySlug}
                onChange={(id) => {
                  setCategoryId(id);
                  setCategorySlug("");
                }}
              />
              <div className={styles.field}>
                <label htmlFor="keyword" className="text-sm font-medium text-slate-700">
                  <Search /> Keyword
                </label>
                <Input
                  placeholder="Wedding, DJ, Floral..."
                  id="keyword" aria-label="Keyword"
                  maxLength={120}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>

              <div className={styles.field}>
                <label htmlFor="city" className="text-sm font-medium text-slate-700">
                  <MapPin /> City / Location
                </label>
                <Input
                  placeholder="e.g. Colombo"
                  id="city" aria-label="Town or city"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  disabled={!!nearby}
                />
                {nearby && (
                  <p className="text-xs text-slate-500">
                    Turn off nearby search to choose a city instead.
                  </p>
                )}
              </div>

              <div className={styles.apply}>
                <Button
                  type="submit"
                  className={styles.action}
                >
                  <Search aria-hidden="true" /> Apply Filters
                </Button>
              </div>
          </div>
              <div className={styles.nearby}>
                <Button
                  type="button"
                  onClick={findNearby}
                  disabled={locating || isLoading}
                  variant="outline"
                  className={styles.locate}
                >
                  <LocateFixed aria-hidden="true" />
                  {locating
                    ? "Finding your location…"
                    : "Use my location · 50 km"}
                </Button>
                {locationError && (
                  <p role="alert" className="text-sm text-red-700">
                    {locationError}
                  </p>
                )}
                {nearby && (
                  <div className="space-y-2">
                    <p role="status" className="text-sm text-teal-700">
                      Searching within 50 km of your location
                    </p>
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={() => {
                        setNearby(null);
                        setSortBy("NEWEST");
                        void fetchResults(
                          query,
                          city,
                          "NEWEST",
                          categoryId,
                          categorySlug,
                          1,
                          null,
                        );
                      }}
                    >
                      Turn off nearby search
                    </Button>
                  </div>
                )}
              </div>
        </form>
        <section aria-label="Vendor results">
          <div className={styles.toolbar}>
            <h2 aria-live="polite">
              {isLoading ? "Searching..." : searchError ? "Vendor directory" :
                <>{meta?.total ?? businesses.length} <em>{meta?.total === 1 ? "vendor" : "vendors"}</em> found</>}
            </h2>
            <div className="flex items-center gap-2">
              <span className="hidden sm:inline text-sm">Sort by:</span>
              <Select
                value={sortBy}
                onValueChange={(val) => {
                  if (val) {
                    setSortBy(val);
                    fetchResults(query, city, val, categoryId);
                  }
                }}
              >
                <SelectTrigger aria-label="Sort vendors" className="w-[180px] bg-white">
                  <SelectValue placeholder="Sort order">
                    {
                      {
                        NEWEST: "Newest Additions",
                        DISTANCE: "Nearest first",
                        RATING_DESC: "Highest Rated",
                        PRICE_ASC: "Price: Low to High",
                        PRICE_DESC: "Price: High to Low",
                      }[sortBy]
                    }
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {nearby && (
                    <SelectItem value="DISTANCE">Nearest first</SelectItem>
                  )}
                  <SelectItem value="NEWEST">Newest Additions</SelectItem>
                  <SelectItem value="RATING_DESC">Highest Rated</SelectItem>
                  <SelectItem value="PRICE_ASC">Price: Low to High</SelectItem>
                  <SelectItem value="PRICE_DESC">Price: High to Low</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Results Grid */}
          {searchError ? (
            <div role="alert" className={styles.message}>
              <RefreshCw aria-hidden="true" />
              <p>{searchError}</p>
              <Button
                onClick={() =>
                  fetchResults(
                    query,
                    city,
                    sortBy,
                    categoryId,
                    categorySlug,
                    meta?.page || 1,
                  )
                }
              >
                Retry search
              </Button>
            </div>
          ) : isLoading ? (
            <div className={styles.cards}>
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div
                  key={i}
                  className="h-[400px] bg-slate-100 animate-pulse rounded-2xl"
                />
              ))}
            </div>
          ) : businesses.length === 0 ? (
            <div className={styles.message}>
              <SearchX aria-hidden="true" />
              <h3 className="text-2xl font-bold text-slate-900 mb-2">
                No vendors found
              </h3>
              <p className="max-w-md">
                {nearby
                  ? "No matching vendors with saved coordinates were found within 50 km. Try normal city search; some vendors have not added their coordinates yet."
                  : "We couldn't find any vendors matching your current filters. Try adjusting your search terms or location."}
              </p>
              <Button onClick={clearFilters} variant="outline">
                Clear Filters
              </Button>
            </div>
          ) : (
            <div className={styles.cards}>
              {businesses.map((business) => (
                <MarketplaceVendorCard key={business.id} business={business} />
              ))}
            </div>
          )}
          {meta?.totalPages > 1 && !isLoading && !searchError && (
            <nav
              aria-label="Search result pages"
              className="mt-8 flex items-center justify-center gap-4"
            >
              <Button
                variant="outline"
                disabled={meta.page <= 1}
                onClick={() =>
                  fetchResults(
                    query,
                    city,
                    sortBy,
                    categoryId,
                    categorySlug,
                    meta.page - 1,
                  )
                }
              >
                Previous
              </Button>
              <span>
                Page {meta.page} of {meta.totalPages}
              </span>
              <Button
                variant="outline"
                disabled={meta.page >= meta.totalPages}
                onClick={() =>
                  fetchResults(
                    query,
                    city,
                    sortBy,
                    categoryId,
                    categorySlug,
                    meta.page + 1,
                  )
                }
              >
                Next
              </Button>
            </nav>
          )}
        </section>
      </main>
      <Footer gold />
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          Loading search results...
        </div>
      }
    >
      <SearchContent />
    </Suspense>
  );
}
