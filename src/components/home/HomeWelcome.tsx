import { BrandLogo } from "@/components/brand/BrandLogo";
import type { CSSProperties } from "react";
import styles from "./HomeWelcome.module.css";
import { WelcomeInvitation } from "./WelcomeInvitation";
import { WelcomeRings } from "./WelcomeRings";

const DURATION_MS = 2800;

// Art-directed placements leave the middle of the invitation clear for the logo.
const petals = [
  [17, 15, 19, -22, 40], [32, 8, 14, 28, 230], [78, 17, 20, -64, 130],
  [92, 42, 13, 42, 370], [9, 53, 16, 38, 280], [26, 73, 19, -38, 120],
  [63, 83, 12, 52, 320], [82, 65, 16, -12, 210],
] as const;
const glints = [[10, 32], [37, 22], [70, 11], [87, 53], [20, 86], [60, 74]] as const;

function WelcomeDecor() {
  return (
    <div className={styles.decor} data-welcome-decor="">
      {/* Fine botanical engraving, like the corners of a wedding invitation. */}
      <svg className={styles.definitions} width="0" height="0" focusable="false">
        <defs>
          <g id="welcome-bloom">
            {[0, 72, 144, 216, 288].map(angle => (
              <path key={angle} transform={`rotate(${angle})`} d="M0 0C-5-2-8-8-5-11C-2-14 2-10 2-6C3-10 6-10 6-7C6-3 2-1 0 0Z" />
            ))}
            <circle r="2" fill="#bd965a" />
          </g>
          <g id="welcome-sprig">
            <path className={styles.stem} pathLength="1" d="M-12 206C24 171 36 126 82 91S173 45 243 17M42 133Q39 103 52 77M86 89Q74 68 82 41M120 67Q146 75 165 70M161 50Q172 28 192 17" />
            <g className={styles.leaves}>
              <path d="M21 163Q1 146 10 122Q26 137 21 163ZM37 139Q47 113 67 113Q60 135 37 139ZM46 100Q32 87 37 69Q49 77 46 100ZM61 109Q56 88 69 73Q77 92 61 109ZM106 75Q93 56 101 41Q114 55 106 75ZM144 59Q148 40 165 34Q160 52 144 59ZM179 43Q197 42 211 52Q189 58 179 43ZM214 28Q222 11 241 10Q235 23 214 28Z" />
              <use href="#welcome-bloom" transform="translate(52 77) rotate(-18) scale(1.05)" />
              <use href="#welcome-bloom" transform="translate(82 39) rotate(18) scale(.74)" />
              <use href="#welcome-bloom" transform="translate(168 70) rotate(-12) scale(.86)" />
            </g>
          </g>
        </defs>
      </svg>
      <svg className={`${styles.corner} ${styles.upper}`} viewBox="0 0 252 208" focusable="false">
        <use href="#welcome-sprig" />
      </svg>
      <svg className={`${styles.corner} ${styles.lower}`} viewBox="0 0 252 208" focusable="false">
        <use href="#welcome-sprig" />
      </svg>
      {petals.map(([x, y, size, turn, delay]) => (
        <i key={x} data-welcome-petal="" className={styles.petal} style={{
          left: `${x}%`, top: `${y}%`, width: size, "--turn": `${turn}deg`,
          "--drift": x > 50 ? "-18px" : "18px", animationDelay: `${delay}ms`,
        } as CSSProperties} />
      ))}
      {glints.map(([x, y], i) => (
        <i key={x} data-welcome-glint="" className={styles.glint} style={{
          left: `${x}%`, top: `${y}%`, animationDelay: `${180 + i * 145}ms`,
        }} />
      ))}
      <WelcomeRings className={styles.motif} />
      <WelcomeInvitation className={styles.motif} />
    </div>
  );
}

// Run during the first document paint, not after hydration: returning visitors
// shouldn't see a flash of the welcome screen. If storage or JS is unavailable,
// the default is the ordinary, fully usable homepage.
const playOnEntry = `(() => {
  const cover = document.getElementById("home-welcome");
  try {
    if (!cover || location.hash || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const key = "nakathata:home-welcome:seen";
    const replay = ${process.env.NODE_ENV === "development"} && new URLSearchParams(location.search).get("preview") === "welcome";
    if (!replay && sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
    cover.setAttribute("data-playing", "");
    const events = new AbortController();
    const finish = () => { cover.removeAttribute("data-playing"); events.abort(); };
    cover.addEventListener("click", finish, { signal: events.signal });
    window.addEventListener("keydown", finish, { capture: true, signal: events.signal });
    window.addEventListener("pagehide", finish, { signal: events.signal });
    setTimeout(finish, ${DURATION_MS});
  } catch { cover?.removeAttribute("data-playing"); }
})();`;

export function HomeWelcome() {
  return (
    <>
      <div id="home-welcome" className={styles.cover} style={{ "--welcome-duration": `${DURATION_MS}ms` } as CSSProperties} aria-hidden="true" suppressHydrationWarning>
        <WelcomeDecor />
        <div className={styles.seal}>
          <svg className={styles.ring} viewBox="0 0 240 240" fill="none" focusable="false">
            <circle cx="120" cy="120" r="109" className={styles.guide} />
            <circle cx="120" cy="120" r="109" pathLength="1" className={styles.stroke} transform="rotate(-90 120 120)" />
          </svg>
          <div className={styles.artwork}><BrandLogo priority className="w-full" /></div>
        </div>
      </div>
      <script dangerouslySetInnerHTML={{ __html: playOnEntry }} />
    </>
  );
}
