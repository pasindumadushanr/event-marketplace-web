import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { aboutData } from "@/data/about";
import s from "./about.module.css";

export function AboutCTA({ data }: { data: typeof aboutData.cta }) {
  return (
    <section className={s.cta}>
      <h2>{data.title}</h2>
      <p>{data.description}</p>
      <div className={s.actions}>
        <Link href={data.primaryLink}>{data.primaryCTA}<ArrowRight size={17} /></Link>
        <Link href={data.secondaryLink}>{data.secondaryCTA}</Link>
      </div>
    </section>
  );
}
