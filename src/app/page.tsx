import { Navbar } from "@/components/home/Navbar";
import { SimpleHomepage } from "@/components/home/SimpleHomepage";
import styles from "@/components/home/SimpleHomepage.module.css";
import { ClassicHomepage } from "@/components/home/ClassicHomepage";
import { Footer } from "@/components/home/Footer";
import { pageMetadata, BRAND_DESCRIPTION } from "@/lib/seo";
import { getPlatformSettings } from "@/lib/platform-settings-server";
import { PrelaunchCover } from "@/components/home/PrelaunchCover";
import { HomeWelcome } from "@/components/home/HomeWelcome";
import { DEFAULT_SEO } from "@/lib/platform-settings";
import { HomeDirectory, getHomeDirectory } from "@/components/home/HomeDirectory";

export async function generateMetadata() {
  const { seo, general } = await getPlatformSettings();
  const result = pageMetadata(
    seo.metaTitle === DEFAULT_SEO.metaTitle
      ? "Wedding Vendors in Sri Lanka | Nakathata.lk"
      : seo.metaTitle,
    seo.metaDescription || BRAND_DESCRIPTION,
    "/",
  );
  return {
    ...result,
    openGraph: { ...result.openGraph, siteName: general.siteName },
  };
}

const brandStructuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": "https://nakathata.lk/#website",
      name: "Nakathata.lk",
      alternateName: "Nakathata",
      url: "https://nakathata.lk/",
      publisher: { "@id": "https://nakathata.lk/#organization" },
    },
  ],
};

export default async function HomePage() {
  const [settings, directory] = await Promise.all([getPlatformSettings(), getHomeDirectory()]);
  const classic = settings.general.homepageVersion === "v1";
  const prelaunchEnabled = settings.general.prelaunchBanner !== "disabled";
  const theme = settings.general.launchTheme === "pink" ? "pink" : "gold";
  return (
    <div className="min-h-screen bg-background font-sans">
      <HomeWelcome theme={theme} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            ...brandStructuredData,
            "@graph": brandStructuredData["@graph"].map((item) => ({
              ...item,
              name: settings.general.siteName,
            })),
          }).replace(/</g, "\\u003c"),
        }}
      />
      {prelaunchEnabled && (
        <PrelaunchCover theme={theme} siteName={settings.general.siteName} />
      )}
      <Navbar sticky={prelaunchEnabled} solid={!classic} simple={!classic} />
      <main className={`wedding-typography ${classic ? "" : styles.goldHome}`} data-background={classic ? undefined : "gold"}>
        {classic ? <ClassicHomepage /> : <SimpleHomepage torana initialVendors={directory.vendors} />}
        <HomeDirectory directory={directory} />
      </main>
      <Footer gold={!classic} />
    </div>
  );
}
