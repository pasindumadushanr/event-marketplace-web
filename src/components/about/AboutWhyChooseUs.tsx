import Link from "next/link";
import { Plus } from "lucide-react";
import type { aboutData } from "@/data/about";
import s from "./about.module.css";

export function AboutWhyChooseUs({ data }: { data: typeof aboutData.whyChooseUs }) {
  return (
    <section className={s.trust}>
      <div className={s.wrap}>
        <div>
          <p className={s.label}>Trust &amp; safety</p>
          <h2>Before you <em>book</em></h2>
          <Link href="/contact">Contact Nakathata.lk support</Link>
        </div>
        <div>
          {data.map(({ title, description, icon: Icon }) => (
            <details key={title}>
              <summary><Icon size={19} />{title}<Plus size={18} /></summary>
              <p>{description}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
