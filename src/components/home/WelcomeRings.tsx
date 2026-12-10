import styles from "./WelcomeRings.module.css";

export function WelcomeRings({ className }: { className: string }) {
  return (
    <svg className={className} data-welcome-motif="rings" viewBox="0 0 140 106" fill="none" focusable="false">
      <defs>
        <linearGradient id="welcome-band-metal" x1="0" y1="0" x2="1" y2=".7" gradientUnits="objectBoundingBox">
          <stop stopColor="#95703c" />
          <stop offset=".29" stopColor="#e3c388" />
          <stop offset=".50" stopColor="#fcdf99" />
          <stop offset=".73" stopColor="#b48748" />
          <stop offset="1" stopColor="#e3c491" />
        </linearGradient>
        <ellipse id="welcome-band-shape" rx="23" ry="27" />
        <g id="welcome-band">
          <use href="#welcome-band-shape" stroke="#986f3e" strokeWidth="6" />
          <use href="#welcome-band-shape" stroke="url(#welcome-band-metal)" strokeWidth="4.2" />
        </g>
        <clipPath id="welcome-band-front"><rect x="50" y="60" width="36" height="26" /></clipPath>
      </defs>

      <g className={styles.left}>
        <use href="#welcome-band" transform="translate(54 59) rotate(-27)" />
      </g>
      <g className={styles.right}>
        <g transform="translate(84 52) rotate(25)">
          <use href="#welcome-band" />
          <g stroke="#a98050" strokeLinejoin="round" strokeWidth="1.15">
            <path d="M-10-30l4-6h12l4 6-10 9Z" fill="#fbefeb" />
            <path d="M-10-30h20M-5-35l5 14 5-14" />
          </g>
        </g>
      </g>
      {/* The near arc passes over the second band only at the lower crossing. */}
      <g className={styles.left}>
        <g clipPath="url(#welcome-band-front)">
          <use href="#welcome-band" transform="translate(54 59) rotate(-27)" />
        </g>
      </g>
      <path className={styles.spark} d="M108 12l1.5 6.5L116 20l-6.5 1.5L108 28l-1.5-6.5L100 20l6.5-1.5Z" fill="#b88c4c" />
    </svg>
  );
}
