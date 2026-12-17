import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { aboutData } from "@/data/about";
import s from "./about.module.css";

export function AboutHowItWorks({ data }: { data: typeof aboutData.howItWorks }) {
  return (
    <section className={s.steps}>
      <p className={s.label}>How it works</p>
      <h2>From your first search <em>to your celebration</em></h2>
      <ol>
        {data.map(({ title, description, icon: Icon }) => (
          <li key={title}>
            <Icon size={24} strokeWidth={1.6} />
            <h3>{title}</h3>
            <p>{description}</p>
          </li>
        ))}
      </ol>
      <nav aria-label="Planning resources">
        <Link href="/categories">Browse wedding services <ArrowRight size={16} /></Link>
        <Link href="/invitation-templates">Explore digital invitations <ArrowRight size={16} /></Link>
      </nav>
    </section>
  );
}
