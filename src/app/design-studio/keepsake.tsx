import { QRCodeSVG } from "qrcode.react";
import { useLayoutEffect, useRef } from "react";
import type { Options } from "../memories/options";

export const products: Record<number, { page: string; hint: string }> = {
  3: {
    page: "4in 12in",
    hint: "Print single-sided on card. Score across the centre marks at 6 inches and fold with both QR codes facing out. The top panel is upside down by design.",
  },
  4: { page: "2in 6in", hint: "Punch the gold dot for a ribbon if desired." },
  5: {
    page: "148mm 210mm",
    hint: "Trim to A5 and slide into a portrait acrylic holder.",
  },
  6: {
    page: "24in 36in",
    hint: "Send the 2 × 3 ft PDF to a wide-format print shop.",
  },
  7: { page: "3.5in 2in", hint: "Print on card and trim to pocket size." },
};
function Flowers() {
  return (
    <g>
      {[0, 1].map((i) => (
        <g
          key={i}
          transform={i ? "translate(0 0) scale(-1 1) rotate(-90)" : undefined}
        >
          <path
            d="M4 4 Q19 5 29 15"
            fill="none"
            stroke="var(--trim)"
            strokeWidth=".32"
          />
          <path
            fill="#617052"
            d="M8 5Q13 0 20 3Q14 7 8 5M13 6Q20 6 23 14Q16 12 13 6M20 9Q25 6 29 9Q24 11 20 9"
          />
        </g>
      ))}
      <g transform="translate(8 8)" fill="var(--ink)">
        {[0, 60, 120, 180, 240, 300].map((a) => (
          <ellipse
            key={a}
            transform={`rotate(${a})`}
            rx="2.2"
            ry="3.5"
            cy="-2.8"
          />
        ))}
        <circle r="1.6" fill="#ecbf73" />
      </g>
    </g>
  );
}

type Props = {
  format: number;
  names: string;
  day: string;
  link: string;
  settings: Options;
  sample: boolean;
  table: number;
};
export function Keepsake({
  format,
  names,
  day,
  link,
  settings,
  sample,
  table,
}: Props) {
  const tent = format === 3,
    narrow = format === 4,
    pocket = format === 7;
  const w = pocket ? 175 : 100,
    h = pocket ? 100 : narrow ? 300 : format === 5 ? (100 * 210) / 148 : 150;
  const si = settings.language === "si";
  const ink = "var(--ink)",
    trim = "var(--trim)";
  const font =
    settings.font === "modern"
      ? "Arial"
      : settings.font === "classic"
        ? "Georgia"
        : "StudioScript";
  const sheet = useRef<SVGSVGElement>(null);
  useLayoutEffect(() => {
    const svg = sheet.current!;
    function fit() {
      svg.querySelectorAll<SVGTextElement>("text").forEach((t) => {
        const size = Number(t.getAttribute("font-size"));
        t.style.fontSize = size + "px";
        const width = t.getComputedTextLength();
        const max = Number(t.dataset.max);
        if (width > max) t.style.fontSize = (size * max) / width + "px";
      });
    }
    fit();
    document.fonts.addEventListener("loadingdone", fit);
    // Additional numbered tent sheets are hidden until print media is active.
    window.addEventListener("beforeprint", fit);
    return () => {
      document.fonts.removeEventListener("loadingdone", fit);
      window.removeEventListener("beforeprint", fit);
    };
  });
  const cx = pocket ? 49 : 50;
  function words(
    str: string,
    y: number,
    size: number,
    face = "Arial",
    max = pocket ? 73 : 79,
  ) {
    return (
      <text
        x={cx}
        y={y}
        data-max={max}
        fontFamily={face + ", StudioSinhala, serif"}
        fontSize={size}
        textAnchor="middle"
        fill={ink}
      >
        {str}
      </text>
    );
  }
  const qr = pocket ? 60 : narrow ? 70 : tent ? 51 : 55;
  const top = pocket ? 20 : narrow ? 173 : tent ? 65 : 62;
  const caption = sample
    ? "SAMPLE ONLY"
    : format === 6
      ? si
        ? "ආයුබෝවන්"
        : "Welcome"
      : si
        ? "අපේ මංගල දිනය"
        : "Our wedding day";
  const call = si ? "ඔබේ ඡායාරූප බෙදාගන්න" : "Scan to share photos";
  const panel = (
    <g>
      <rect width={w} height={h} fill="var(--paper)" />
      {settings.template !== "minimal" && (
        <rect
          x="4"
          y="4"
          width={w - 8}
          height={h - 8}
          rx={settings.template === "arch" ? 24 : 0}
          fill="none"
          stroke={trim}
          strokeWidth=".38"
        />
      )}
      {settings.template === "classic" && (
        <>
          <g transform="translate(1 1) scale(.78)"><Flowers /></g>
          <g transform={`translate(${w - 1} ${h - 1}) rotate(180) scale(.78)`}>
            <Flowers />
          </g>
        </>
      )}
      {narrow && (
        <circle
          cx="50"
          cy="12"
          r="3"
          fill="none"
          stroke={trim}
          strokeWidth=".7"
        />
      )}
      {words(
        caption,
        pocket ? 22 : narrow ? 49 : 18,
        narrow ? 7 : pocket ? 5 : format === 6 ? 8 : 4,
        "Georgia",
        52,
      )}
      {words(
        names,
        pocket ? 42 : narrow ? 88 : 34,
        narrow ? 17 : pocket ? 14 : 12,
        font,
      )}
      {words(
        day,
        pocket ? 53 : narrow ? 106 : 43,
        pocket ? 5 : narrow ? 6 : 3.6,
      )}
      {tent &&
        words(
          (si ? "මේසය " : "Table ") + String(table).padStart(2, "0"),
          59,
          12,
          "Georgia",
        )}
      {!tent && !pocket && (
        <path
          d={narrow ? "M25 138h50 M50 134l4 4-4 4-4-4Z" : "M37 53h26"}
          fill={trim}
          stroke={trim}
          strokeWidth=".4"
        />
      )}
      <g transform={`translate(${pocket ? 95 : (w - qr) / 2} ${top})`}>
        <rect
          x="-0.8"
          y="-0.8"
          width={qr + 1.6}
          height={qr + 1.6}
          fill="white"
          stroke={trim}
          strokeWidth=".4"
        />
        <QRCodeSVG
          value={link}
          level="M"
          marginSize={4}
          size={qr}
          title="Guest album"
        />
      </g>
      {words(
        call,
        pocket ? 71 : narrow ? 261 : 126,
        pocket ? 7 : narrow ? 8 : 5.5,
        "Georgia",
      )}
      {settings.branding &&
        words(
          "Nakathata.lk",
          pocket ? 84 : narrow ? 278 : 135,
          pocket ? 4.6 : narrow ? 5 : 3.4,
        )}
    </g>
  );
  return (
    <svg
      ref={sheet}
      className="mc-product"
      viewBox={`0 0 ${w} ${tent ? 2 * h : h}`}
      aria-label={tent ? "Table " + table : "Guest QR design"}
      role="img"
    >
      {tent && <g transform="translate(100 150) rotate(180)">{panel}</g>}
      <g transform={tent ? "translate(0 150)" : undefined}>{panel}</g>
      {tent && <path d="M0 150h3M97 150h3" stroke="#555" strokeWidth=".3" />}
    </svg>
  );
}
