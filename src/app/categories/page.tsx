import { PUBLIC_API_URL } from "@/lib/site-url";
import CategoryDirectory from "./CategoryDirectory";

export default async function CategoriesPage() {
  const initial = await fetch(`${PUBLIC_API_URL}/business-categories`, {
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  }).then(res => res.ok ? res.json() : null).catch(() => null);
  return <CategoryDirectory initial={Array.isArray(initial) ? initial : null} />;
}
