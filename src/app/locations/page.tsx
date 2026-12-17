'use client';

import { useState, useMemo } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import Image from 'next/image';
import { 
  MapPin, 
  Search, 
  Building2, 
  Palmtree, 
  Mountain, 
  Compass, 
  ArrowUpRight,
  SearchX,
  ArrowRight, 
  Truck, 
} from 'lucide-react';
import { Navbar } from '@/components/home/Navbar';
import { Footer } from '@/components/home/Footer';
import styles from "./locations.module.css";
import { SRI_LANKA_DISTRICTS } from "@/data/districts";

// Dynamically import Leaflet Map to avoid SSR window errors
const SriLankaMap = dynamic(() => import('@/components/locations/SriLankaMap'), {
  ssr: false,
  loading: () => (
    <div className={styles.loading} role="status">Loading Sri Lanka map…</div>
  ),
});



const PROVINCES = [
  'All Provinces',
  'Western',
  'Central',
  'Southern',
  'Northern',
  'Eastern',
  'North Western',
  'North Central',
  'Uva',
  'Sabaragamuwa'
] as const;



export default function LocationsPage() {
  const [selectedProvince, setSelectedProvince] = useState<string>('All Provinces');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeDistrictId, setActiveDistrictId] = useState('colombo');

  const filteredDistricts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return SRI_LANKA_DISTRICTS.filter((district) =>
      (selectedProvince === 'All Provinces' || district.province === selectedProvince) &&
      (!query || [district.name, district.province, ...district.keyTowns, ...district.popularCategories]
        .some((value) => value.toLowerCase().includes(query)))
    );
  }, [selectedProvince, searchQuery]);

  const activeDistrict = SRI_LANKA_DISTRICTS.find((district) => district.id === activeDistrictId) || SRI_LANKA_DISTRICTS[0];
  const featuredDistricts = ['colombo', 'kandy', 'galle'].map((id) => SRI_LANKA_DISTRICTS.find((district) => district.id === id)!);
  const showOnMap = (id: string) => {
    setActiveDistrictId(id);
    document.getElementById('location-map')?.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
      block: 'start',
    });
  };

  const query = searchQuery.trim().toLowerCase();
  const reset = () => {
    setSelectedProvince("All Provinces");
    setSearchQuery("");
  };

  return (
    <div className={styles.page}>
      <Navbar solid simple />
      <main className="wedding-typography">
        <header className={styles.hero}>
          <picture className={styles.photo}>
            <source media="(max-width: 700px)" srcSet="/images/hero/sri-lanka-map-mobile.webp" />
            <img src="/images/hero/sri-lanka-map-hero.webp" alt="" width={1890} height={524} fetchPriority="high" />
          </picture>
          <div className={styles.wrap}>
            <p className={styles.kicker}><Compass size={16} /> Explore Sri Lanka</p>
            <h1>Wedding vendors <em>by location</em></h1>
            <p>From Colombo to the hill country, find a team near your celebration.</p>
            <div className={styles.quick}>
              {featuredDistricts.map((district, index) => {
                const Icon = [Building2, Mountain, Palmtree][index];
                return (
                  <Link key={district.id} prefetch={false} href={`/locations/${district.id}`}>
                    <Icon size={16} aria-hidden /> {district.name}
                  </Link>
                );
              })}
            </div>
          </div>
        </header>

        <div className={styles.wrap}>
          <section id="district-directory" aria-label="District directory" className={styles.directory}>
            <div className={styles.filters}>
              <div className={styles.row}>
                <label className={styles.search}>
                  <Search size={19} aria-hidden />
                  <input type="search" id="district-search" value={searchQuery}
                    aria-label="Search districts, towns, or services"
                    placeholder="Search district, town, or service…"
                    onChange={event => setSearchQuery(event.target.value)} />
                </label>
                <a className={styles.action} href="#location-map"><MapPin size={18} /> Explore the map</a>
              </div>
              <div role="group" className={styles.provinces} aria-label="Filter by province">
                {PROVINCES.map(province => (
                  <button key={province} type="button" aria-pressed={selectedProvince === province}
                    onClick={() => setSelectedProvince(province)}>{province}</button>
                ))}
              </div>
            </div>
            <div className={styles.heading}>
              <h2 role="status">{filteredDistricts.length} {filteredDistricts.length === 1 ? "District" : "Districts"} <em>{selectedProvince === "All Provinces" ? "in Sri Lanka" : "in " + selectedProvince + " Province"}</em></h2>
              {(query || selectedProvince !== "All Provinces") && <button onClick={reset}>Reset filters</button>}
            </div>
            {!filteredDistricts.length && (
              <div className={styles.empty}>
                <SearchX size={30} />
                <p>No matching districts. Try another town or province.</p>
                <Link href={`/search?q=${encodeURIComponent(searchQuery.trim())}`}>Search vendor profiles <ArrowRight size={16} /></Link>
              </div>
            )}
            <div className={styles.grid}>
              {filteredDistricts.map(district => {
                const town = district.keyTowns.find(name => name.toLowerCase().includes(query));
                const service = query && district.popularCategories.find(name => name.toLowerCase().includes(query));
                const towns = town ? [town, ...district.keyTowns.filter(name => name !== town)] : district.keyTowns;
                return (
                  <article key={district.id} className={styles.card}>
                    <Link prefetch={false} href={`/locations/${district.id}`} className={styles.cover} aria-label={`Explore vendors in ${district.name}`}>
                      <Image src={district.image} alt="" fill unoptimized onError={event => { event.currentTarget.hidden = true; }} />
                      <span>{district.province} Province</span>
                      <h3>{district.name}</h3>
                    </Link>
                    <p>{service || district.tagline}</p>
                    <small>{towns.slice(0,3).join(" · ")}</small>
                    <div className={styles.links}>
                      <button type="button" onClick={() => showOnMap(district.id)} aria-label={`Show ${district.name} on map`}><MapPin size={15} /> Map</button>
                      <Link href={`/locations/${district.id}`} prefetch={false}>Explore vendors <ArrowUpRight size={16} /></Link>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
          <section id="location-map" className={styles.map} aria-labelledby="map-heading">
            <div className={styles.heading}>
              <h2 id="map-heading">Interactive <em>Sri Lanka map</em></h2>
              <a href="#district-directory">Back to districts ↑</a>
            </div>
            <div className={styles.split}>
              <SriLankaMap districts={SRI_LANKA_DISTRICTS} activeDistrictId={activeDistrictId} onSelectDistrict={setActiveDistrictId} />
              <div className={styles.detail}>
                <div className={styles.cover}>
                  <Image key={activeDistrict.id} src={activeDistrict.image} alt="" fill unoptimized onError={event => { event.currentTarget.hidden = true; }} />
                  <span>{activeDistrict.province} Province</span>
                  <h3 aria-live="polite">{activeDistrict.name}</h3>
                </div>
                <p>{activeDistrict.description}</p>
                <h4 className={styles.kicker}>Towns to explore</h4>
                <div className={styles.towns}>
                  {activeDistrict.keyTowns.map(town => <Link key={town} prefetch={false} href={`/search?city=${encodeURIComponent(town)}`}>{town}</Link>)}
                </div>
                <Link prefetch={false} href={`/locations/${activeDistrict.id}`} className={styles.action}>Explore {activeDistrict.name} vendors <ArrowRight size={16} /></Link>
              </div>
            </div>
          </section>
          <aside className={styles.tip}>
            <Truck size={24} />
            <p>Planning a wedding away from home? Ask vendors about travel fees, availability and venue capacity before you book.</p>
            <Link href="/contact">Contact us <ArrowRight size={16} /></Link>
          </aside>
        </div>
      </main>
      <Footer gold />
    </div>
  );
}
