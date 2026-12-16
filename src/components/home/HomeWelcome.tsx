import Image from "next/image";
import styles from "./HomeWelcome.module.css";

// Run during the first document paint, not after hydration: returning visitors
// shouldn't see a flash of the welcome screen. If storage or JS is unavailable,
// the default is the ordinary, fully usable homepage.
const playOnEntry = `(() => {
  const cover = document.getElementById("home-welcome");
  try {
    if (!cover || location.hash || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const key = "nakathata:home-welcome:seen";
    const replay = cover.hasAttribute("data-preview") || (${process.env.NODE_ENV === "development"} && new URLSearchParams(location.search).get("preview") === "welcome");
    if (!replay && sessionStorage.getItem(key)) return;
    const video = cover.querySelector("video");
    if (!video) return;
    if (!replay) sessionStorage.setItem(key, "1");
    const events = new AbortController();
    const options = { signal: events.signal };
    // Follow the wordmark reveal, including when playback buffers or seeks.
    const syncBanner = () => {
      cover.toggleAttribute("data-procession", video.currentTime >= 0.83 && video.currentTime < 1.99);
    };
    video.addEventListener("timeupdate", syncBanner, options);
    video.addEventListener("seeked", syncBanner, options);
    const finish = () => {
      clearTimeout(deadline);
      events.abort();
      video.pause();
      cover.removeAttribute("data-procession");
      cover.removeAttribute("data-playing");
    };
    // Never hold up the homepage for a slow or blocked video.
    const deadline = setTimeout(finish, 3500);
    video.addEventListener("ended", finish, options);
    video.addEventListener("error", finish, options);
    cover.addEventListener("click", finish, options);
    window.addEventListener("keydown", finish, { ...options, capture: true });
    window.addEventListener("pagehide", finish, options);
    cover.setAttribute("data-playing", "");
    video.muted = true;
    video.play().catch(finish);
  } catch { cover?.removeAttribute("data-playing"); }
})();`;

export function HomeWelcome({ theme, preview }: { theme: "gold" | "pink"; preview?: boolean }) {
  return (
    <>
      <div id="home-welcome" data-theme={theme} data-preview={preview || undefined} className={styles.cover} aria-hidden="true" suppressHydrationWarning>
        <div className={styles.stage}>
          <video
            className={styles.film}
            src="/images/nakathata-welcome.mp4"
            muted
            playsInline
            preload="none"
            disablePictureInPicture
            width={720}
            height={720}
          />
          <Image
            className={styles.procession}
            src={`/images/welcome-${theme}-perahera.webp`}
            alt=""
            unoptimized
            width={1600}
            height={800}
          />
        </div>
      </div>
      <script dangerouslySetInnerHTML={{ __html: playOnEntry }} />
    </>
  );
}
