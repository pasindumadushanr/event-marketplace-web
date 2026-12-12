import { MARKETPLACE_DESCRIPTION, pageMetadata } from "@/lib/seo";
export const metadata = pageMetadata(
  "About Nakathata.lk | Sri Lanka Wedding & Event Marketplace",
  MARKETPLACE_DESCRIPTION,
  "/about",
);
export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
