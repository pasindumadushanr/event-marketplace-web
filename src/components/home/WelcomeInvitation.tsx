import styles from "./WelcomeInvitation.module.css";

export function WelcomeInvitation({ className }: { className: string }) {
  return (
    <svg className={className} data-welcome-motif="invitation" viewBox="0 0 120 100"
      fill="none" stroke="#a98245" strokeWidth="1.4" strokeLinejoin="round"
      strokeLinecap="round" focusable="false" aria-hidden="true">
      <g transform="rotate(-7 60 54)">
        <path className={styles.lining} fill="#eddbbd"
          d="M15 44 56 13Q60 10 64 13L105 44Z" />
        <rect x="15" y="44" width="90" height="43" rx="2.4" fill="#f5e6cc" />
        {/* This viewport is the pocket: the moving card never protrudes below it. */}
        <svg width="120" height="85" overflow="hidden">
          <g className={styles.card}>
            <rect x="23" y="19" width="74" height="60" rx="2" fill="#fffaf0" />
            <path d="M27 29V24Q31 24 32 22H88Q89 24 93 24V29"
              stroke="#c8aa70" strokeWidth=".9" />
            <path d="M60 38C58 36 53 33 53 30C53 26 58 25 60 29C62 25 67 26 67 30C67 33 62 36 60 38Z"
              fill="#d9a8a0" stroke="#ad7871" strokeWidth=".9" />
            <path d="M38 34h7m30 0h7M47 43h26" stroke="#bea16b" strokeWidth=".9" />
          </g>
        </svg>
        <path d="M15 44 57 64Q60 66 63 64L105 44V84Q105 87 102 87H18Q15 87 15 84Z"
          fill="#fbf2e0" />
        <path d="m17 84 30-22m56 22L73 62" stroke="#c8ad7e" strokeWidth="1" />
        <path className={styles.flap} fill="#fcf4e4"
          d="M15 44H105L63 67Q60 69 57 67Z" />
        <g transform="translate(60 66)">
          <path d="M-8-3Q-9-7-5-8Q-2-11 1-9Q5-10 7-7Q11-5 9-1Q11 3 8 5Q7 9 3 9Q0 12-3 9Q-8 10-9 6Q-12 2-8-3Z"
            fill="#ca938e" stroke="#a66b67" strokeWidth="1" />
          <circle r="6.2" stroke="#f0c0ad" strokeWidth=".9" />
          <path d="m-2 3 3-6m-2 4q-3 0-2-3q3 0 2 3Zm1-2q3 0 3-3q-3 0-3 3Z"
            fill="#f6dfc1" stroke="#f6dfc1" strokeWidth=".65" />
        </g>
      </g>
    </svg>
  );
}
