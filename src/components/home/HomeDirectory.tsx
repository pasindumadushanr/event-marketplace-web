import Link from "next/link";
import { PUBLIC_API_URL } from "@/lib/site-url";
import { SRI_LANKA_DISTRICTS } from "@/data/districts";
import { weddingGuides } from "@/data/wedding-guides";
import { isLocal, type Listing } from "@/lib/vendor-directory";
import type { BusinessCategory } from "@/lib/categories";

async function read(path: string) {
  try {
    const response = await fetch(PUBLIC_API_URL + path, {
      next: { revalidate: 120 },
      signal: AbortSignal.timeout(5000),
    });
    if (response.ok) return await response.json();
  } catch {
    // Keep the search form and guides available; vendor cards retry in the browser.
  }
  return null;
}

export async function getHomeDirectory() {
  const [search, categories] = await Promise.all([
    read("/discovery/search?sortBy=NEWEST&limit=4"),
    read("/business-categories"),
  ]);
  const vendors: Listing[] | undefined = Array.isArray(search?.data)
    ? search.data.filter((v: Listing) => typeof v?.id === "string" && typeof v.name === "string").slice(0, 4)
    : undefined;
  const services: BusinessCategory[] = Array.isArray(categories)
    ? categories.filter((c: BusinessCategory) => c?.slug && c.name && c.status !== "INACTIVE" &&
        (c.businessCount ?? c._count?.businesses ?? 0) > 0)
      .sort((a, b) => (b.businessCount ?? 0) - (a.businessCount ?? 0)).slice(0, 6)
    : [];
  const districts = SRI_LANKA_DISTRICTS.filter(d => vendors?.some(v => isLocal(v, d.name)));
  return { vendors, services, districts };
}

export function HomeDirectory({ directory }: { directory: Awaited<ReturnType<typeof getHomeDirectory>> }) {
  const groups = [
    {
      title: "Wedding services",
      links: [
        ...directory.services.map(c => [c.name, "/c/" + encodeURIComponent(c.slug)]),
        ["All vendor categories", "/categories"],
      ],
    },
    {
      title: "Browse by district",
      links: [
        ...directory.districts.map(d => ["Wedding vendors in " + d.name, "/locations/" + d.id]),
        ["All 25 districts", "/locations"],
      ],
    },
    {
      title: "Plan your wedding",
      links: [
        ...weddingGuides.map(g => [g.title, "/blog/" + g.slug]),
        ["Digital wedding invitations", "/invitation-templates"],
      ],
    },
  ];
  return (
    <nav aria-label="Wedding directory and planning guides" className="bg-[#faf8f5] px-5 py-10 sm:px-8">
      <div className="mx-auto grid max-w-6xl gap-8 md:grid-cols-3">
        {groups.map(group => (
          <div key={group.title}>
            <h2 className="mb-3 text-xl font-semibold text-[#294737]">{group.title}</h2>
            <ul>
              {group.links.map(([label, path]) => (
                <li key={path}>
                  <Link href={path} prefetch={false} className="inline-flex min-h-11 items-center py-2 text-sm text-[#355746] underline decoration-[#c9bc9d] underline-offset-4 hover:decoration-current">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </nav>
  );
}
