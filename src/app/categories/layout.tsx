import { pageMetadata } from "@/lib/seo";
export const metadata = pageMetadata(
  "Wedding Vendors in Sri Lanka by Category | Nakathata.lk",
  "Explore wedding venues, photography, bridal wear, beauty, decor, cakes, cars and more. Find specialist event vendors across Sri Lanka.",
  "/categories",
);
export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
