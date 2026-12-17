import { HeartHandshake, Store } from "lucide-react";
import type { aboutData } from "@/data/about";
import s from "./about.module.css";

export function AboutMissionVision({ data }: { data: typeof aboutData.missionVision }) {
  return (
    <section className={s.pair} aria-label="Mission and vision">
      {[data.mission, data.vision].map((item, index) => {
        const Icon = index ? Store : HeartHandshake;
        return (
          <div key={item.title}>
            <Icon size={28} strokeWidth={1.5} />
            <h2>{item.title}</h2>
            <p>{item.description}</p>
          </div>
        );
      })}
    </section>
  );
}
