import { cache } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Navbar } from "@/components/home/Navbar";
import { Footer } from "@/components/home/Footer";
import { VendorCard } from "@/components/discovery/VendorCard";
import { SRI_LANKA_DISTRICTS } from "@/data/districts";
import { breadcrumbs, jsonLd, pageMetadata } from "@/lib/seo";
import { PUBLIC_API_URL } from "@/lib/site-url";
import { isLocal, vendorList, type Listing } from "@/lib/vendor-directory";

type Props = { params: Promise<{ district: string }> };
const load = cache(async (id: string) => {
  const district = SRI_LANKA_DISTRICTS.find(d => d.id === id);
  if (!district) notFound();
  const response = await fetch(PUBLIC_API_URL + "/discovery/search?city=" + encodeURIComponent(district.name), {
    next: { revalidate: 300 }, signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error("District directory temporarily unavailable");
  const { data }: { data: Listing[] } = await response.json();
  const local = data.filter(v => isLocal(v, district.name));
  const travelling = data.filter(v => !isLocal(v, district.name) && v.servesIslandWide);
  return { district, local, travelling };
});

export async function generateMetadata({ params }: Props) {
  const { district, local } = await load((await params).district);
  return {
    ...pageMetadata(
      `Wedding Vendors in ${district.name}, Sri Lanka | Nakathata.lk`,
      `Find wedding and event vendors in ${district.name} District. Compare local businesses and island-wide services, then ask about dates, travel fees and packages.`,
      "/locations/" + district.id,
    ),
    robots: { index: local.length > 0, follow: true },
  };
}

export default async function DistrictPage({ params }: Props) {
  const { district, local, travelling } = await load((await params).district);
  const title = "Wedding vendors in " + district.name;
  const vendors = [...local, ...travelling];
  return <div className="min-h-screen bg-[#f7f8f4]">
    <Navbar solid />
    <main className="wedding-typography mx-auto max-w-7xl px-5 pb-20 pt-36">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd([
        breadcrumbs([{name: "Home", path: "/"}, {name: "Locations", path: "/locations"}, {name: district.name, path: "/locations/" + district.id}]),
        ...(vendors.length ? [vendorList(title, vendors)] : []),
      ]) }} />
      <Link href="/locations" className="underline">All districts</Link> / {district.province} Province
      <h1 className="mt-6 text-4xl font-semibold text-[#183e38]">{title}</h1>
      <p className="mt-4 max-w-2xl leading-7">Planning an event around {district.keyTowns.slice(0,3).join(", ")} or elsewhere in {district.name} District? Share your venue pin and arrival time when asking for a quote.</p>
      {!local.length && <p className="my-6">No local profiles listed yet. <Link href="/categories" className="underline">Browse all services</Link>.</p>}
      {([["Local vendors", local], ["Island-wide vendors · confirm travel costs", travelling]] as const).map(([heading, items]) =>
        items.length > 0 && <section key={heading} className="my-10">
          <h2 className="mb-5 text-2xl font-semibold">{heading}</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{items.map(v => <VendorCard key={v.id} business={v} />)}</div>
        </section>)}
      <div className="flex flex-wrap gap-6 text-emerald-900 underline">
        <Link href={"/search?city=" + encodeURIComponent(district.name)}>Search all vendors serving {district.name}</Link>
        <Link href="/blog/choosing-wedding-vendors-sri-lanka">How to compare quotes</Link>
      </div>
    </main>
    <Footer />
  </div>;
}
