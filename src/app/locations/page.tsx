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
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SRI_LANKA_DISTRICTS } from "@/data/districts";

// Dynamically import Leaflet Map to avoid SSR window errors
const SriLankaMap = dynamic(() => import('@/components/locations/SriLankaMap'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[600px] bg-slate-900 rounded-3xl flex flex-col items-center justify-center text-slate-400 gap-3 border border-slate-800">
      <div className="h-8 w-8 rounded-full border-2 border-emerald-500 border-t-transparent animate-spin" />
      <p className="text-xs font-semibold tracking-wide uppercase text-slate-400">Loading Sri Lanka Geographic Map...</p>
    </div>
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
      (!query || [district.name, ...district.keyTowns, ...district.popularCategories]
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

  return (
    <div className="wedding-typography min-h-screen bg-[#faf8f4] font-sans text-slate-900">
      <div className="h-20 bg-slate-900"><Navbar /></div>
      <header className="relative overflow-hidden bg-slate-900 pb-24 pt-14 sm:pb-32 sm:pt-20">
        <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(212,175,55,0.18),transparent_65%)]" />
        <div aria-hidden="true" className="absolute -right-28 -top-28 h-[560px] w-[560px] rounded-full border border-white/10" />
        <div className="relative mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[1.25fr_1fr] lg:items-end lg:gap-20 lg:px-8">
          <div>
            <p className="mb-6 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.22em] text-[#e5c76b]"><Compass className="h-4 w-4" aria-hidden="true" /> Explore Sri Lanka</p>
            <h1 className="text-4xl font-semibold leading-[1.12] tracking-tight text-white sm:text-5xl lg:text-6xl">Your occasion.<br /><span className="font-serif font-normal italic text-[#e5c76b]">An extraordinary setting.</span></h1>
            <p className="mt-6 max-w-lg text-base leading-relaxed text-slate-300">City lights, ocean breezes, or misty hills. Discover a place that feels like you, then find the people to bring your celebration to life.</p>
          </div>
          <div className="rounded-2xl border border-white/15 bg-white/5 p-6 sm:p-8">
            <label htmlFor="hero-location-search" className="mb-3 block text-sm font-medium text-white">Where are you dreaming of celebrating?</label>
            <form action="#district-directory" className="flex gap-2">
              <div className="relative min-w-0 flex-1">
                <Search className="absolute left-3.5 top-4 h-4 w-4 text-slate-500" aria-hidden="true" />
                <Input id="hero-location-search" value={searchQuery} onChange={(event) => { setSearchQuery(event.target.value); setSelectedProvince('All Provinces'); }} placeholder="Try Colombo, Ella, or Galle" className="h-12 rounded-xl border-0 bg-white pl-10 text-slate-900" />
              </div>
              <button type="submit" aria-label="Find districts" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#e5c76b] text-slate-900 hover:bg-[#f0d98f] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"><ArrowRight className="h-5 w-5" /></button>
            </form>
            <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-xs text-slate-300"><span>25 districts to explore</span><span>9 provinces</span><span>One memorable occasion</span></div>
          </div>
        </div>
      </header>

      <main className="relative mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <section aria-labelledby="destination-inspiration" className="relative -mt-12 mb-16">
          <h2 id="destination-inspiration" className="sr-only">Find your kind of celebration</h2>
          <div className="grid gap-4 sm:grid-cols-3 sm:gap-6">
            {featuredDistricts.map((district, index) => {
              const Icon = [Building2, Mountain, Palmtree][index];
              return (
                <Link key={district.id} prefetch={false} href={`/locations/${district.id}`} className="group relative isolate flex h-64 items-end overflow-hidden rounded-2xl bg-slate-800 p-6 shadow-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary sm:h-72">
                  <Image src={district.image} alt="" fill unoptimized sizes="(max-width: 640px) 100vw, 33vw" className="object-cover transition-transform duration-500 motion-safe:group-hover:scale-105" />
                  <span className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/30 to-slate-950/10" />
                  <span className="absolute left-5 top-5 flex items-center gap-2 rounded-full border border-white/20 bg-slate-900/50 px-3 py-1.5 text-xs text-white backdrop-blur-sm"><Icon className="h-3.5 w-3.5" aria-hidden="true" />{['City celebrations', 'Hill-country moments', 'Coastal occasions'][index]}</span>
                  <span className="relative flex w-full items-end justify-between gap-3">
                    <span><span className="block text-xs text-slate-200">{district.province} Province</span><span className="mt-1 block text-3xl font-semibold tracking-tight text-white">{district.name}</span></span>
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/30 text-white group-hover:bg-white group-hover:text-slate-900"><ArrowUpRight className="h-5 w-5" aria-hidden="true" /></span>
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        <section id="district-directory" aria-labelledby="directory-heading" className="scroll-mt-28">
          <div className="mb-8 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div><p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#8c6c19]">Find your place</p><h2 id="directory-heading" className="text-3xl font-semibold tracking-tight sm:text-4xl">Every district. A different story.</h2><p className="mt-3 text-sm text-slate-500">Explore the island by province, district, or the town you have in mind.</p></div>
            <a href="#location-map" className="inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-slate-300 bg-white px-5 py-3 text-sm font-medium hover:bg-slate-100"><MapPin className="h-4 w-4" aria-hidden="true" /> Explore the map <ArrowUpRight className="h-4 w-4" aria-hidden="true" /></a>
          </div>
          <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
            <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <label htmlFor="district-search" className="sr-only">Search districts, towns, or services</label>
                <Search className="absolute left-4 top-4 h-4 w-4 text-slate-400" aria-hidden="true" />
                <Input id="district-search" value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} placeholder="Search district, town, or service…" className="h-12 rounded-xl border-slate-200 bg-slate-50 pl-11" />
              </div>
              <p role="status" className="shrink-0 text-sm text-slate-500">{filteredDistricts.length} of 25 districts</p>
            </div>
            <div className="flex flex-wrap gap-2" aria-label="Filter by province">
              {PROVINCES.map((province) => (
                <button key={province} type="button" aria-pressed={selectedProvince === province} onClick={() => setSelectedProvince(province)} className={`rounded-full border px-4 py-2.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${selectedProvince === province ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-200 text-slate-600 hover:border-[#b49a50] hover:bg-[#faf8f4]'}`}>{province}</button>
              ))}
            </div>
          </div>
          {filteredDistricts.length === 0 ? (
            <div className="mb-16 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
              <SearchX className="mx-auto mb-4 h-8 w-8 text-[#8c6c19]" aria-hidden="true" /><h3 className="text-xl font-semibold">Let’s try another place.</h3><p className="mt-2 text-sm text-slate-500">No districts match these filters. Try another town or choose a different province.</p><Button variant="outline" className="mt-5" onClick={() => { setSearchQuery(''); setSelectedProvince('All Provinces'); }}>Reset filters</Button>
            </div>
          ) : (
            <div className="mb-16 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredDistricts.map((district) => (
                <article key={district.id} className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white transition-shadow hover:shadow-lg">
                  <Link prefetch={false} href={`/locations/${district.id}`} aria-label={`Explore vendors in ${district.name}`} className="relative block h-52 overflow-hidden bg-slate-200 focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-primary">
                    <Image src={district.image} alt="" fill unoptimized sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw" className="object-cover transition-transform duration-500 motion-safe:group-hover:scale-105" />
                    <span className="absolute inset-0 bg-gradient-to-t from-slate-950/85 to-transparent" />
                    <span className="absolute left-5 top-5 rounded-full border border-white/20 bg-slate-900/60 px-3 py-1 text-xs text-white">{district.province} Province</span>
                    <h3 className="absolute bottom-5 left-5 right-5 text-2xl font-semibold tracking-tight text-white">{district.name}</h3>
                  </Link>
                  <div className="flex flex-1 flex-col p-5">
                    <p className="mb-4 line-clamp-2 min-h-10 text-sm leading-relaxed text-slate-600">{district.tagline}</p>
                    <div className="mb-5 flex flex-wrap gap-1.5">{district.keyTowns.slice(0, 3).map((town) => <span key={town} className="rounded-md bg-[#f5f3ee] px-2 py-1 text-xs text-slate-600">{town}</span>)}</div>
                    <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                      <button type="button" onClick={() => showOnMap(district.id)} className="inline-flex items-center gap-1.5 rounded-md py-1 text-xs font-medium text-slate-500 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-primary" aria-label={`Show ${district.name} on map`}><MapPin className="h-3.5 w-3.5" aria-hidden="true" /> View on map</button>
                      <Link prefetch={false} href={`/locations/${district.id}`} className="inline-flex items-center gap-2 rounded-md py-1 text-sm font-semibold text-[#80621b] hover:text-slate-900">Explore vendors <ArrowUpRight className="h-4 w-4" aria-hidden="true" /></Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <section id="location-map" aria-labelledby="map-heading" className="relative isolate mb-16 scroll-mt-28 rounded-3xl border border-slate-200 bg-white p-5 sm:p-8">
          <div className="mb-8"><p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#8c6c19]">A new perspective</p><h2 id="map-heading" className="text-3xl font-semibold tracking-tight">Let the island inspire you.</h2><p className="mt-3 text-sm text-slate-500">Select a district on the map to discover its towns and celebration ideas.</p></div>
          <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
            <div className="min-w-0"><SriLankaMap districts={SRI_LANKA_DISTRICTS} activeDistrictId={activeDistrictId} onSelectDistrict={setActiveDistrictId} /></div>
            <div className="overflow-hidden rounded-2xl bg-[#f5f3ee]">
              <div className="relative h-48 bg-slate-200"><Image src={activeDistrict.image} alt="" fill unoptimized sizes="(max-width: 1024px) 100vw, 40vw" className="object-cover" /><span className="absolute inset-0 bg-gradient-to-t from-slate-950/70 to-transparent" /><p className="absolute bottom-5 left-6 text-xs font-medium uppercase tracking-widest text-white">{activeDistrict.province} Province</p></div>
              <div className="p-6 sm:p-8">
                <h3 className="text-3xl font-semibold tracking-tight">{activeDistrict.name}</h3><p className="mt-3 text-sm leading-relaxed text-slate-600">{activeDistrict.description}</p>
                <h4 className="mb-3 mt-6 text-xs font-semibold uppercase tracking-widest text-[#80621b]">Towns to explore</h4>
                <div className="flex flex-wrap gap-2">{activeDistrict.keyTowns.map((town) => <span key={town} className="rounded-lg bg-white px-3 py-1.5 text-xs text-slate-600">{town}</span>)}</div>
                <Link prefetch={false} href={`/locations/${activeDistrict.id}`} className="mt-7 flex items-center justify-between gap-3 rounded-xl bg-slate-900 px-5 py-4 text-sm font-medium text-white hover:bg-slate-800">Explore {activeDistrict.name} vendors <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" /></Link>
              </div>
            </div>
          </div>
        </section>

        <section className="grid gap-10 rounded-3xl bg-slate-900 p-7 text-white sm:p-12 lg:grid-cols-[1fr_1.2fr]">
          <div><p className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-[#e5c76b]">Make it your own</p><h2 className="text-3xl font-semibold leading-tight tracking-tight">The right place.<br /><span className="font-serif font-normal italic text-[#e5c76b]">The right people.</span></h2><p className="mt-4 text-sm leading-relaxed text-slate-300">Start with a setting you love, then speak with vendors about the details that make your day special.</p><Link href="/contact" className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-[#e5c76b] hover:underline">Need a little guidance? <ArrowUpRight className="h-4 w-4" aria-hidden="true" /></Link></div>
          <div className="grid gap-5 sm:grid-cols-2">
            {[{ icon: Building2, title: 'Find your setting', text: 'Explore venues by location, then confirm capacity, dates, and facilities directly with the venue.' }, { icon: Truck, title: 'Bring your team', text: 'Many event professionals travel. Ask about service areas, travel fees, and availability before booking.' }].map(({ icon: Icon, title, text }) => <div key={title} className="rounded-2xl border border-white/10 bg-white/5 p-6"><Icon className="mb-5 h-6 w-6 text-[#e5c76b]" aria-hidden="true" /><h3 className="mb-3 text-base font-semibold">{title}</h3><p className="text-sm leading-relaxed text-slate-300">{text}</p></div>)}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
