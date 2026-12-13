"use client";

import { useState } from "react";
import type { CSSProperties } from "react";
import styles from "./RosePetals.module.css";

const petals = [
  { left: "7%", size: "15px", sway: "35px", turn: "118deg", delay: "-4s", duration: "20s" },
  { left: "20%", size: "11px", sway: "-20px", turn: "-88deg", delay: "-16s", duration: "23s" },
  { left: "34%", size: "13px", sway: "26px", turn: "95deg", delay: "-13s", duration: "21s" },
  { left: "48%", size: "10px", sway: "-38px", turn: "-110deg", delay: "-6s", duration: "19s" },
  { left: "60%", size: "15px", sway: "-32px", turn: "-125deg", delay: "-8s", duration: "24s" },
  { left: "76%", size: "18px", sway: "43px", turn: "100deg", delay: "-14s", duration: "20s" },
  { left: "87%", size: "12px", sway: "-29px", turn: "-95deg", delay: "-17s", duration: "22s" },
  { left: "94%", size: "16px", sway: "-42px", turn: "132deg", delay: "-2s", duration: "23s" },
] as const;

const weddingPositions = [2, 12, 30, 47, 64, 81, 93, 98];

export function RosePetals({ wedding = false }: { wedding?: boolean }) {
  const [paused, setPaused] = useState(false);

  return (
    <>
      <div aria-hidden="true" data-testid={wedding ? "wedding-petals" : "hero-rose-petals"} data-paused={paused} className={wedding ? styles.wedding + " " + styles.layer : styles.layer}>
        {petals.map((petal, index) => (
          <span key={petal.left} className={styles.drift} style={{
            "--left": wedding ? weddingPositions[index] + "%" : petal.left,
            "--size": petal.size,
            "--sway": petal.sway,
            "--turn": petal.turn,
            "--delay": petal.delay,
            "--duration": petal.duration,
          } as CSSProperties}>
            <span className={styles.petal} />
          </span>
        ))}
      </div>
      <button type="button" className={styles.control} onClick={() => setPaused((value) => !value)}>
        {paused ? "Resume petals" : "Pause petals"}
      </button>
    </>
  );
}
