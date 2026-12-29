import { useLayoutEffect, useRef } from "react";
import {
  type Draft,
  type Table,
  type Template,
  geometry,
  squareSide,
  headerLayout,
  layout,
  faceGrid,
  themes,
} from "./engine";
function CoupleTitle({
  names,
  width,
  gold,
  height,
}: {
  names: string;
  width: number;
  gold: string;
  height: number;
}) {
  const title = useRef<SVGTextElement>(null);
  const display = names
    .trim()
    .replace(/\s+and\s+|\s*&\s*/gi, " & ")
    .replace(
      /(^|\s)([a-z])/g,
      (_, space, letter) => space + letter.toUpperCase(),
    );
  useLayoutEffect(() => {
    const node = title.current;
    if (!node) return;
    function fit() {
      if (!node?.isConnected) return;
      // Measure the actual swashes and descenders, not just the baseline.
      const box = node.getBBox();
      if (!box.width || !box.height) return;
      const scale = Math.min((width - 420) / box.width, height / box.height);
      node.setAttribute(
        "transform",
        `translate(0 ${height / 2}) scale(${scale}) translate(${-box.x - box.width / 2} ${-box.y - box.height / 2})`,
      );
    }
    fit();
    document.fonts.addEventListener("loadingdone", fit);
    return () => document.fonts.removeEventListener("loadingdone", fit);
  }, [display, width, height]);
  return (
    <text
      ref={title}
      fontFamily="StudioScript, StudioSinhala, Georgia, serif"
      fontSize="68"
    >
      {display.split(/( & )/).map((part, i) => (
        <tspan key={i} fill={part === " & " ? gold : undefined}>
          {part}
        </tspan>
      ))}
    </text>
  );
}
function Vine() {
  return (
    <g stroke="currentColor" strokeWidth=".9" fill="none">
      <path d="M0 0 Q93 -8 146 81 M54 10 Q90 7 124 23" />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <g
          key={i}
          transform={
            "translate(" +
            (10 + 20 * i) +
            " " +
            i * i * 1.6 +
            ") rotate(" +
            i * 8 +
            ")"
          }
        >
          <path
            fill="currentColor"
            opacity=".67"
            d="M0 0 Q-9 -12 -19 -9 Q-10 1 0 0 M8 0 Q-3 0 -6 12 Q5 10 8 0"
          />
          <circle cx="4" cy="-9" r="2.2" />
        </g>
      ))}
    </g>
  );
}
export function Portrait() {
  return (
    <g
      fill="none"
      stroke="currentColor"
      strokeWidth=".68"
      strokeLinecap="round"
    >
      <ellipse cy="23" rx="19" ry="22" />
      <path d="M-19 20 C-24 16 -24 31 -18 30 M19 20 C24 16 24 31 18 30 M-6 44 V48 Q-13 48 -16 54 M6 44 V48 Q13 48 16 54 M-6 48 Q0 53 6 48" />
    </g>
  );
}
export function TableArt({
  table: t,
  hideGuestNames = false,
  shape,
  theme,
  across,
}: {
  table: Table;
  hideGuestNames?: boolean;
  shape: Template;
  theme: Draft["theme"];
  across: number;
}) {
  const [paper, gold, ink] = themes[theme];
  const names = hideGuestNames ? Array<string>(t.capacity).fill("") : t.names.slice(0, t.capacity);
  const { width, height, seats } = geometry(
    shape,
    t.capacity,
    names.length,
    across,
  );
  const classic = shape === "Classic";
  const side = squareSide(t.capacity);
  const limit =
    shape === "Round" ? 62 : shape === "Square" ? side - 18 : width - 24;
  return (
    <g fill={ink} textAnchor="middle" fontFamily="Georgia,serif">
      {shape === "Square" &&
        [0, 4].map((inset) => (
          <rect
            key={inset}
            x={inset - side / 2}
            y={inset - side / 2}
            width={side - 2 * inset}
            height={side - 2 * inset}
            rx="5"
            stroke={gold}
            strokeWidth={inset ? 0.45 : 1}
            fill={paper}
          />
        ))}
      {shape === "Round" && (
        <>
          <circle r="39" stroke={gold} fill={paper} />
          <circle r="36" stroke={gold} strokeWidth=".45" fill="none" />
          <path
            d="M-12 19H-3L0 16L3 19H12M-3 19L0 22L3 19"
            stroke={gold}
            fill="none"
          />
        </>
      )}
      {shape === "Banquet" && (
        <>
          <rect
            x={7 - width / 2}
            y="-20"
            width={width - 14}
            height="40"
            rx="7"
            stroke={gold}
            fill={paper}
          />
          {[-1, 1].map((side) => (
            <path
              key={side}
              transform={`translate(${side * (width / 2 - 14)} 0)`}
              d="M0 -8L3 0L0 8L-3 0Z"
              fill={gold}
            />
          ))}
        </>
      )}
      <g transform={`translate(0 ${classic ? -height / 2 : -23})`}>
        <text
          y="13"
          fill={gold}
          fontFamily="Arial"
          letterSpacing="1.4"
          fontSize="6"
        >
          TABLE
        </text>
        <text y="30" fontSize="16" data-limit={limit}>
          {t.label}
        </text>
        {classic && (
          <path
            d={`M${-limit / 2} 36h${limit}`}
            stroke={gold}
            strokeWidth=".45"
          />
        )}
      </g>
      {names.map((name, j) => {
        const words = name.trim().split(/\s+/);
        const split =
          name.length > 11 && words.length > 1
            ? Math.ceil(words.length / 2)
            : words.length;
        return (
          <g
            key={j}
            transform={`translate(${seats[j].x} ${seats[j].y})`}
            style={{ color: ink }}
          >
            <Portrait />
            {!hideGuestNames && [words.slice(0, split), words.slice(split)].map((line, k) => (
              <text
                key={k}
                y={63 + k * 7}
                fontFamily="Arial,StudioSinhala,sans-serif"
                fontSize="5.5"
              >
                {line.join(" ")}
              </text>
            ))}
          </g>
        );
      })}
    </g>
  );
}
export function Board({
  draft: d,
  plan: p,
  page = 0,
}: {
  draft: Draft;
  plan: ReturnType<typeof layout>;
  page?: number;
}) {
  const { w, h, cardW, cardH, cols, across } = p;
  const [paper, gold, ink] = themes[d.theme];
  const list = p.groups[page],
    rows = Math.ceil(list.length / cols);
  // Borrow only spare space above the first row, preserving print dimensions.
  const firstRow = 116 + (h - 152 - rows * (cardH + 10) + 10) / 2;
  const header = headerLayout(d, p);
  const detail = [
    d.date &&
      new Date(d.date + "T12:00").toLocaleDateString("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric",
      }),
    d.venue,
  ]
    .filter(Boolean)
    .join("   ·   ");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={w + "mm"}
      height={h + "mm"}
      viewBox={"0 0 " + w + " " + h}
      role="img"
      aria-label={(d.faceCount != null ? "Draw Yourself " : "Wedding seating chart ") + (page + 1)}
      style={{
        color: gold,
        fontFamily: "Georgia, serif",
        textAnchor: "middle",
      }}
      fill={ink}
    >
      <rect width={w} height={h} fill={paper} />
      {[9, 14].map((m) => (
        <rect
          key={m}
          x={m}
          y={m}
          width={w - 2 * m}
          height={h - 2 * m}
          rx="13"
          fill="none"
          stroke={gold}
          strokeWidth={m === 9 ? 1.3 : 0.4}
        />
      ))}
      {p.showHeader && <>
      <g transform="translate(46 36)">
        <Vine />
      </g>
      <g transform={"translate(" + (w - 46) + " 36) scale(-1 1)"}>
        <Vine />
      </g>
      <g transform={`translate(${w / 2} ${header.top}) scale(${header.scale})`}>
        <text y="8" fontSize="10" letterSpacing="2" fill={gold}>
          {d.faceCount != null ? "THE WEDDING GUESTBOOK" : "THE WEDDING SEATING CHART"}
        </text>
        <text y={header.headingY} fontSize={header.heading}>
          {d.faceCount == null && "Find Your Seat, "}
          <tspan fontStyle="italic" fill={gold}>
            Draw Yourself
          </tspan>
        </text>
        {d.couple.trim() && (
          <g transform={`translate(0 ${header.nameTop})`}>
            <CoupleTitle
              names={d.couple}
              width={w}
              gold={gold}
              height={header.names}
            />
          </g>
        )}
        {detail && (
          <text
            y={header.detailTop + header.details}
            data-limit={(w - 420) / header.scale}
            fontSize={header.details}
            fontFamily="Georgia,StudioSinhala,serif"
          >
            {detail}
          </text>
        )}
      </g>
      </>}
      {d.faceCount != null && faceGrid(p, page).map(({ x, y }, i) => (
        <g key={i} transform={`translate(${x} ${y})`} color={ink}>
          <Portrait />
        </g>
      ))}
      {list.map((t, i) => {
        const n = Math.min(cols, list.length - Math.floor(i / cols) * cols);
        const x = (w - n * (cardW + 10) + 10) / 2 + (i % cols) * (cardW + 10);
        const y = firstRow + Math.floor(i / cols) * (cardH + 10);
        return (
          <g key={i} transform={"translate(" + x + " " + y + ")"}>
            <rect
              width={cardW}
              height={cardH}
              rx="8"
              stroke={gold}
              strokeOpacity=".6"
              strokeWidth=".65"
              fill="#fff"
              fillOpacity=".6"
            />
            <g transform={`translate(${cardW / 2} ${cardH / 2})`}>
              <TableArt
                table={t}
                shape={t.shape ?? d.template ?? "Classic"}
                theme={d.theme}
                hideGuestNames={d.hideGuestNames}
                across={across}
              />
            </g>
          </g>
        );
      })}
      {d.faceCount == null && <text x={w / 2} y={h - 22} fontSize="9" fontStyle="italic" fill={gold}>
        A little drawing, a lovely memory.
        {p.pages > 1 ? "   ·   Board " + (page + 1) + " of " + p.pages : ""}
      </text>}
    </svg>
  );
}
export function overflow(root: HTMLElement) {
  return Array.from(root.querySelectorAll('svg[role="img"] text'))
    .filter((el) => {
      const t = el as SVGTextElement;
      const limit = Number(
        t.getAttribute("data-limit") ??
          (t.getAttribute("font-size") === "5.5" ? 49 : Infinity),
      );
      return t.getComputedTextLength() > limit;
    })
    .map((x) => x.textContent);
}
