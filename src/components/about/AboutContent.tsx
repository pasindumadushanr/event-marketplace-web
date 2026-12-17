import styles from "./about.module.css";

import { AboutHero } from "@/components/about/AboutHero";
import { AboutStory } from "@/components/about/AboutStory";
import { AboutMissionVision } from "@/components/about/AboutMissionVision";
import { AboutWhyChooseUs } from "@/components/about/AboutWhyChooseUs";
import { AboutHowItWorks } from "@/components/about/AboutHowItWorks";
import { AboutStatistics } from "@/components/about/AboutStatistics";
import { AboutValues } from "@/components/about/AboutValues";
import { AboutCTA } from "@/components/about/AboutCTA";
import { aboutData } from "@/data/about";

export function AboutContent() {
  return (
    <main className={`wedding-typography ${styles.page}`}>
      <AboutHero data={aboutData.hero} />
      <AboutStory data={aboutData.story} />
      <AboutMissionVision data={aboutData.missionVision} />
      <AboutHowItWorks data={aboutData.howItWorks} />
      <AboutWhyChooseUs data={aboutData.whyChooseUs} />
      <AboutStatistics />
      <AboutValues data={aboutData.values} />
      <AboutCTA data={aboutData.cta} />
    </main>
  );
}
