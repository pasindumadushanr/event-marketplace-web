import { Navbar } from "@/components/home/Navbar";
import { Footer } from "@/components/home/Footer";
import { HomeDirectory, getHomeDirectory } from "@/components/home/HomeDirectory";
import { SimpleHomepage } from "@/components/home/SimpleHomepage";
import styles from "@/components/home/SimpleHomepage.module.css";
import { SITE_URL } from "@/lib/site-url";
export const metadata = {
  title: "Home V2 — Simple design | Nakathata.lk",
  robots: { index: false, follow: true },
  alternates: { canonical: SITE_URL },
};
export default async function HomeV2({ searchParams }: {
  searchParams: Promise<{ entrance?: string; background?: string }>;
}) {
  const { entrance, background } = await searchParams;
  const gold = background === "gold";
  const directory = gold ? await getHomeDirectory() : null;
  return (
    <div className="min-h-screen bg-background font-sans">
      <Navbar solid simple />
      <main className={`wedding-typography ${gold ? styles.goldHome : ""}`} data-background={gold ? "gold" : undefined}>
        <SimpleHomepage torana={entrance === "torana"} initialVendors={directory?.vendors} />
        {directory && <HomeDirectory directory={directory} />}
      </main>
      <Footer gold={gold} />
    </div>
  );
}
