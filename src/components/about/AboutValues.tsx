import { WeddingSection } from "@/components/home/WeddingSection";
import type { aboutData } from "@/data/about";
import s from "./about.module.css";

export function AboutValues({ data }: { data: typeof aboutData.values }) {
  return (
    <WeddingSection label="Our values" tone="white" motif="ribbon">
      <div className={s.values}>
        <h2>Our <em>values</em></h2>
        <ul>
          {data.map(({ title, description, icon: Icon }) => (
            <li key={title}>
              <Icon size={23} /><h3>{title}</h3><p>{description}</p>
            </li>
          ))}
        </ul>
      </div>
    </WeddingSection>
  );
}
