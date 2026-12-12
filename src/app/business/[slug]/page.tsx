import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPublicBusiness } from "@/lib/public-business";
import { SITE_URL } from "@/lib/site-url";
import BusinessProfileClient from "./BusinessProfileClient";
import { pageMetadata, breadcrumbs, jsonLd } from "@/lib/seo";
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  try {
    const business = await getPublicBusiness(slug);
    if (!business)
      return {
        title: "Business not found | Nakathata.lk",
        robots: { index: false, follow: false },
      };
    const seo = business.profileSettings?.seo || {};
    const place = business.district || business.city || "Sri Lanka";
    const service = business.category?.name || "Event services";
    const title = seo.metaTitle?.trim() || `${business.name} | ${service} in ${place} | Nakathata.lk`;
    const description =
      seo.metaDescription ||
      business.description?.replace(/<[^>]*>/g, "").slice(0, 160) ||
      `Explore ${service} from ${business.name} in ${place}. Contact the vendor directly for wedding packages, prices and availability.`;
    const url = `${SITE_URL}/business/${encodeURIComponent(seo.slug || business.id)}`;
    const image = seo.ogImage || business.coverImage || business.logo;
    return pageMetadata(title, description, new URL(url).pathname, image);
  } catch {
    return {
      title: "Business profile | Nakathata.lk",
      robots: { index: false },
    };
  }
}
export default async function BusinessPage({ params }: Props) {
  const { slug } = await params;
  let business;
  try {
    business = await getPublicBusiness(slug);
  } catch {
    /* Client shows the API error. */
  }
  if (business === null) notFound();
  const path = business
    ? `/business/${encodeURIComponent(business.profileSettings?.seo?.slug || business.id)}`
    : "";
  const data = business
    ? {
        "@context": "https://schema.org",
        "@type": business.address || business.city ? "LocalBusiness" : "Organization",
        areaServed: business.profileSettings?.servesIslandWide ? "Sri Lanka" : business.district || business.city || undefined,
        knowsAbout: business.category?.name || undefined,
        "@id": `${SITE_URL}${path}#business`,
        name: business.name,
        url: `${SITE_URL}${path}`,
        description: business.description
          ?.replace(/<[^>]*>/g, "")
          .slice(0, 500),
        image: business.coverImage || business.logo || undefined,
        telephone: business.phone || undefined,
        address:
          business.address || business.city
            ? {
                "@type": "PostalAddress",
                streetAddress: business.address || undefined,
                addressLocality: business.city || undefined,
                addressRegion: business.district || undefined,
                addressCountry: "LK",
              }
            : undefined,
      }
    : null;
  return (
    <>
      {data && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLd(data) }}
        />
      )}
      {business && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: jsonLd(
              breadcrumbs([
                { name: "Home", path: "/" },
                { name: "Vendor categories", path: "/categories" },
                { name: business.name, path },
              ]),
            ),
          }}
        />
      )}
      <BusinessProfileClient key={slug} slug={slug} initialData={business} />
    </>
  );
}
