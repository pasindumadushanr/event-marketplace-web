import Link from "next/link";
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
    <div className="min-h-screen bg-slate-50 font-sans flex flex-col">
      <div className="bg-slate-900">
        <Navbar />
      </div>
      
      {/* Spacer for fixed navbar */}
      <div className="h-20 bg-slate-900" />
      
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd([
          aboutPage,
          breadcrumbs([{ name: "Home", path: "/" }, { name: aboutPage.name, path: "/about" }]),
        ]) }}
      />
      <AboutContent />
      <nav aria-label="Planning resources" className="flex flex-wrap justify-center gap-x-6 gap-y-3 px-5 py-6 text-sm font-semibold text-emerald-950 underline underline-offset-4">
        <Link href="/categories">Browse wedding services</Link>
        <Link href="/invitation-templates">Explore digital invitations</Link>
        <Link href="/contact">Contact Nakathata.lk support</Link>
      </nav>

      <Footer />
    </div>
  );
}
