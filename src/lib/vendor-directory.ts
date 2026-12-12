import type { VendorCardProps } from "@/components/discovery/VendorCard";
import { SITE_URL } from "./site-url";

export type Listing = VendorCardProps["business"] & { district?: string };

export function vendorList(name: string, vendors: Listing[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    itemListElement: vendors.map(({ id, name }, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name,
      url: SITE_URL + "/business/" + encodeURIComponent(id),
    })),
  };
}

export function isLocal(vendor: Listing, district: string) {
  return [vendor.district, vendor.city].some(value => value?.trim().toLowerCase() === district.toLowerCase());
}
