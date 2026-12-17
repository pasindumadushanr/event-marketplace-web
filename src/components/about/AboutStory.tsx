import { WeddingSection } from "@/components/home/WeddingSection";
import type { aboutData } from "@/data/about";
import s from "./about.module.css";

export function AboutStory({ data }: { data: typeof aboutData.story }) {
  return (
    <WeddingSection label="Our story" motif="rings" tone="white">
      <div className={s.story}>
        <div>
          <p className={s.label}>Our story</p>
          <h2>{data.title}</h2>
        </div>
        <p>{data.content}</p>
      </div>
    </WeddingSection>
  );
}
