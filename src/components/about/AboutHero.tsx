import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import type { aboutData } from "@/data/about";
import s from "./about.module.css";

export function AboutHero({ data }: { data: typeof aboutData.hero }) {
  const [intro, ...brand] = data.title.split(" ");
  return (
    <header className={s.hero}>
      <picture>
        <source media="(max-width: 740px)" srcSet="/images/hero/about-mobile.webp" />
        <img src="/images/hero/about-desktop.webp" alt="" width={1890} height={524} fetchPriority="high" />
      </picture>
      <div className={s.wrap}>
        <p className={s.label}><Sparkles size={16} /> Weddings &amp; events in Sri Lanka</p>
        <h1>{intro} <em>{brand.join(" ")}</em></h1>
        <p>{data.description}</p>
        <div className={s.actions}>
          <Link href={data.primaryLink}>{data.primaryCTA}<ArrowRight size={17} /></Link>
          <Link href={data.secondaryLink}>{data.secondaryCTA}</Link>
        </div>
      </div>
    </header>
  );
}
