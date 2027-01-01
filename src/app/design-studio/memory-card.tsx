import { printFormats } from "../memories/print-layouts";
import { Keepsake, products } from "./keepsake";
import { useState } from "react";
import { Printer } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import type { Options } from "../memories/options";

const layouts = [
  {
    label: "4 × 6 in · Table card",
    page: "4in 6in",
    width: "4in",
    height: "6in",
    copies: 1,
  },
  {
    label: "5 × 7 in · Frame",
    page: "5in 7in",
    width: "5in",
    height: "7in",
    copies: 1,
  },
  {
    label: "A4 · 4 cards (90 × 130 mm)",
    page: "A4 portrait",
    width: "90mm",
    height: "130mm",
    copies: 4,
  },
];

function Flourish() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 200 40"
      className="mc-flourish"
      fill="currentColor"
    >
      {[1, -1].map((side) => (
        <g
          key={side}
          transform={side === 1 ? undefined : "translate(200 0) scale(-1 1)"}
        >
          <path
            d="M3 24 Q42 13 86 28 M45 20 Q56 21 68 12"
            stroke="currentColor"
            fill="none"
          />
          <path d="M63 15 Q66 6 79 6 Q76 13 63 15 M36 20 Q26 10 19 15 Q26 21 36 20 M58 22 Q46 34 36 29 Q44 22 58 22 M96 30 Q83 29 82 15 Q95 18 96 30" />
          <circle cx="12" cy="17" r="2" />
        </g>
      ))}
      <path d="M100 3 Q110 16 100 28 Q90 16 100 3 M95 32 H105 L100 37Z" />
    </svg>
  );
}

export function MemoryCard({
  link,
  couple,
  date,
  sample,
  settings,
  saveLayout,
  busy,
}: {
  saveLayout?: (layout: number) => Promise<void>;
  busy?: boolean;
  settings: Options;
  link: string;
  couple: string;
  date: string;
  sample: boolean;
}) {
  const [format, setFormat] = useState(settings.layout);
  const [theme, setTheme] = useState(settings.theme);
  const si = settings.language === "si";
  const layout = layouts[format] ?? layouts[0];
  const product = products[format];
  const [first, start] = useState("1"),
    [last, end] = useState("1");
  const valid =
    format !== 3 ||
    (Number.isInteger(+first) &&
      Number.isInteger(+last) &&
      +first >= 1 &&
      +last >= +first &&
      +last <= 200);
  const count = format === 3 && valid ? +last - +first + 1 : 1;
  const day =
    date &&
    new Date(date + "T12:00").toLocaleDateString("en-GB", {
      dateStyle: "long",
    });
  const names = couple.trim();
  return (
    <div className="mc-tools">
      <style>
        {"@page {size: " + (product?.page ?? layout.page) + "; margin: 0;}"}
      </style>
      <h2>Print your guest QR</h2>
      <p>
        Choose a format and check the preview. All formats use the same guest
        link.
      </p>
      <div className="mc-options">
        <label>
          Print layout
          <select
            disabled={busy}
            value={format}
            onChange={(e) => setFormat(Number(e.target.value))}
          >
            {printFormats.map((item, i) => (
              <option key={i} value={i}>
                {item}
              </option>
            ))}
          </select>
        </label>
        <label>
          Print colour · this copy
          <select value={theme} onChange={(e) => setTheme(e.target.value)}>
            <option value="ivory">Ivory &amp; gold</option>
            <option value="rose">Dusty rose</option>
            <option value="sage">Garden sage</option>
          </select>
        </label>
        {format === 3 && (
          <>
            <label>
              First table
              <input
                type="number"
                min={1}
                max={200}
                value={first}
                onChange={(e) => start(e.target.value)}
              />
            </label>
            <label>
              Last table
              <input
                type="number"
                min={1}
                max={200}
                value={last}
                onChange={(e) => end(e.target.value)}
              />
            </label>
          </>
        )}
      </div>
      {saveLayout && !sample && (
        <button
          type="button"
          disabled={busy || format === settings.layout}
          onClick={() => saveLayout(format)}
        >
          {format === settings.layout
            ? "Saved layout"
            : "Save layout for this order"}
        </button>
      )}
      {format === 3 && (
        <p role="status">
          {valid
            ? count + " page(s) · Preview shows the first table."
            : "Enter a valid table range from 1 to 200."}
        </p>
      )}
      <div
        className="mc-sheet"
        data-product={product ? format : undefined}
        data-template={settings.template}
        data-font={settings.font}
        data-theme={theme}
        data-copies={product ? undefined : layout.copies}
      >
        {product
          ? Array.from({ length: count }, (_, i) => (
              <Keepsake
                key={i}
                format={format}
                settings={settings}
                link={link}
                sample={sample}
                names={names}
                day={day}
                table={valid ? +first + i : 1}
              />
            ))
          : Array.from({ length: layout.copies }, (_, i) => (
              <div
                className="mc-card"
                key={i}
                style={{
                  width: layout.width,
                  height: layout.height,
                  aspectRatio:
                    layout.width.slice(0, -2) +
                    " / " +
                    layout.height.slice(0, -2),
                }}
              >
                <div className="mc-frame">
                  <Flourish />
                  <div className="mc-caption">
                    {sample
                      ? "Sample only"
                      : si
                        ? "අපේ මංගල දිනය"
                        : "Our wedding day"}
                  </div>
                  <div
                    className="mc-names"
                    style={{
                      fontSize:
                        (names.length > 50
                          ? 4
                          : names.length > 30
                            ? 5.5
                            : names.length > 20
                              ? 7.5
                              : 10) + "cqw",
                    }}
                  >
                    {names}
                  </div>
                  <div className="mc-date">{day}</div>
                  <div className="mc-qr">
                    <QRCodeSVG
                      value={link}
                      size={300}
                      level="M"
                      marginSize={4}
                      title="Scan to upload wedding memories"
                    />
                  </div>
                  <div className="mc-heading">
                    {si ? "ඔබේ ඇසින්" : "Through your eyes"}
                  </div>
                  <div className="mc-note">
                    {si
                      ? "QR කේතය ස්කෑන් කර ඔබේ මතක අප හා බෙදාගන්න."
                      : "Scan to share your memories with us. No sign-in needed."}
                  </div>
                  {settings.branding && (
                    <div className="mc-signature">Nakathata.lk</div>
                  )}
                </div>
              </div>
            ))}
      </div>
      <p>
        {product
          ? product.hint + " "
          : layout.copies === 4
            ? "A4 · Cut along the marks for four cards. "
            : ""}
        Choose Save as PDF at 100% with margins and headers off. Scan a test
        print first.
      </p>
      <button
        className="primary"
        disabled={!valid}
        onClick={async () => {
          await document.fonts.ready;
          window.print();
        }}
      >
        <Printer size={17} /> Print / Save PDF
      </button>
    </div>
  );
}
