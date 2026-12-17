import { Navbar } from '@/components/home/Navbar';
import { Footer } from '@/components/home/Footer';
import { AboutContent } from '@/components/about/AboutContent';

import { breadcrumbs, jsonLd, MARKETPLACE_DESCRIPTION } from "@/lib/seo";
import { SITE_URL } from "@/lib/site-url";

const aboutPage = {
  "@context": "https://schema.org",
  "@type": "AboutPage",
  "@id": `${SITE_URL}/about#page`,
  url: `${SITE_URL}/about`,
  name: "About Nakathata.lk",
  description: MARKETPLACE_DESCRIPTION,
  mainEntity: { "@id": `${SITE_URL}/#organization` },
  isPartOf: { "@id": `${SITE_URL}/#website` },
};

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#fffdf9] font-sans">
      <Navbar solid simple />
      
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd([
          aboutPage,
          breadcrumbs([{ name: "Home", path: "/" }, { name: aboutPage.name, path: "/about" }]),
        ]) }}
      />
      <AboutContent />
      <Footer gold />
    </div>
  );
}
