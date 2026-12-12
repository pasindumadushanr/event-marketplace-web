import type { Metadata } from "next";
import { SITE_URL } from "./site-url";
import { BUSINESS_CONTACT, type PlatformSettings } from "./platform-settings";

export const MARKETPLACE_DESCRIPTION =
  "Nakathata.lk is an online wedding and event marketplace in Sri Lanka. Compare local vendors, contact them directly and explore digital invitations.";

const networks = {
  facebook: ["facebook.com"],
  instagram: ["instagram.com"],
  youtube: ["youtube.com"],
  tiktok: ["tiktok.com"],
  linkedin: ["linkedin.com"],
  twitter: ["twitter.com", "x.com"],
};

function socialProfiles(social: PlatformSettings["social"]) {
  const profiles = new Set<string>();
  for (const key of Object.keys(networks) as (keyof typeof networks)[]) {
    let url: URL;
    try {
      url = new URL(social[key]);
    } catch {
      continue;
    }
    if (url.protocol !== "https:" || url.username || url.password ||
        url.pathname === "/") continue;
    if (networks[key].some(host => url.hostname === host || url.hostname.endsWith("." + host))) {
      profiles.add(url.href);
    }
  }
  return profiles.size ? [...profiles] : undefined;
}

export function organizationSchema({ general, social }: PlatformSettings) {
  const telephone = general.supportPhone.trim() || BUSINESS_CONTACT.phone;
  const country = { "@type": "Country", name: "Sri Lanka" };
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    additionalType: "https://schema.org/OnlineBusiness",
    "@id": `${SITE_URL}/#organization`,
    name: general.siteName,
    alternateName: "Nakathata",
    url: SITE_URL,
    description: MARKETPLACE_DESCRIPTION,
    areaServed: country,
    logo: {
      "@type": "ImageObject",
      url: `${SITE_URL}/images/brand/nakathata-logo.jpg`,
      width: 2048,
      height: 2048,
    },
    sameAs: socialProfiles(social),
    email: general.contactEmail,
    telephone,
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer support",
      email: BUSINESS_CONTACT.supportEmail,
      telephone,
      url: `${SITE_URL}/contact`,
      availableLanguage: ["Sinhala", "English"],
    },
    makesOffer: ["Wedding and event vendor discovery", "Digital invitations"].map(name => ({
      "@type": "Offer",
      itemOffered: { "@type": "Service", name, areaServed: country },
    })),
  };
}

export const BRAND_DESCRIPTION =
  "Find wedding venues, photographers, bridal wear, cakes, wedding cars and event services across Sri Lanka. Explore vendors and contact your wedding team on Nakathata.lk.";
export function pageMetadata(
  title: string,
  description: string,
  path: string,
  image?: string,
): Metadata {
  const url = `${SITE_URL}${path}`;
  const images = [
    { url: image || `${SITE_URL}/images/brand/nakathata-logo.jpg`, alt: title },
  ];
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      siteName: "Nakathata.lk",
      locale: "en_LK",
      type: "website",
      images,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: images.map((item) => item.url),
    },
  };
}
export function jsonLd(value: unknown) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}
export function breadcrumbs(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: `${SITE_URL}${item.path}`,
    })),
  };
}
