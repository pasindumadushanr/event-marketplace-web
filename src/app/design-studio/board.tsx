import { type Draft, layout, themes } from "./engine";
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
function Portrait() {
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
  const detail = [
    d.couple,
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
      aria-label={"Wedding seating chart " + (page + 1)}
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
      <g transform="translate(46 36)">
        <Vine />
      </g>
      <g transform={"translate(" + (w - 46) + " 36) scale(-1 1)"}>
        <Vine />
      </g>
      <g transform={"translate(" + w / 2 + " 0)"}>
        <text y="39" fontSize="9" letterSpacing="2" fill={gold}>
          THE WEDDING SEATING CHART
        </text>
        <text y="79" fontSize={Math.min(w / 25, 41)}>
          Find Your Seat,{" "}
          <tspan fontStyle="italic" fill={gold}>
            Draw Yourself
          </tspan>
        </text>
        <text y="104" fontSize="12" fontFamily="Arial,StudioSinhala,sans-serif">
          {detail}
        </text>
      </g>
      {list.map((t, i) => {
        const n = Math.min(cols, list.length - Math.floor(i / cols) * cols);
        const x = (w - n * (cardW + 10) + 10) / 2 + (i % cols) * (cardW + 10);
        const y =
          116 +
          (h - 152 - rows * (cardH + 10) + 10) / 2 +
          Math.floor(i / cols) * (cardH + 10);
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
            <text
              x={cardW / 2}
              y="13"
              fill={gold}
              fontFamily="Arial"
              letterSpacing="1.4"
              fontSize="6"
            >
              TABLE
            </text>
            <text x={cardW / 2} y="30" fontSize="16">
              {t.label}
            </text>
            <path
              d={"M12 36 H" + (cardW - 12)}
              stroke={gold}
              strokeWidth=".45"
            />
            {t.names.slice(0, t.capacity).map((name, j) => {
              const width = Math.min(
                across,
                Math.min(t.names.length, t.capacity) -
                  Math.floor(j / across) * across,
              );
              const mid = cardW / 2 + ((j % across) - (width - 1) / 2) * 51;
              const words = name.trim().split(/\s+/);
              const split =
                name.length > 11 && words.length > 1
                  ? Math.ceil(words.length / 2)
                  : words.length;
              return (
                <g
                  key={j}
                  transform={
                    "translate(" +
                    mid +
                    " " +
                    (41 + Math.floor(j / across) * 78) +
                    ")"
                  }
                  style={{ color: ink }}
                >
                  <Portrait />
                  {[words.slice(0, split), words.slice(split)].map(
                    (line, k) => (
                      <text
                        key={k}
                        y={63 + k * 7}
                        fontFamily="Arial,StudioSinhala,sans-serif"
                        fontSize="5.5"
                      >
                        {line.join(" ")}
                      </text>
                    ),
                  )}
                </g>
              );
            })}
          </g>
        );
      })}
      <text x={w / 2} y={h - 22} fontSize="9" fontStyle="italic" fill={gold}>
        A little drawing, a lovely memory.
        {p.pages > 1 ? "   ·   Board " + (page + 1) + " of " + p.pages : ""}
      </text>
    </svg>
  );
}
export function overflow(root: HTMLElement) {
  return Array.from(root.querySelectorAll('svg[role="img"] text'))
    .filter((el) => {
      const t = el as SVGTextElement;
      const size = Number(t.getAttribute("font-size"));
      const limit =
        size === 5.5
          ? 49
          : size === 16
            ? Number(
                t.parentElement?.querySelector("rect")?.getAttribute("width"),
              ) - 8
            : size === 12
              ? (t.ownerSVGElement?.viewBox.baseVal.width ?? 0) - 390
              : Infinity;
      return t.getComputedTextLength() > limit;
    })
    .map((x) => x.textContent);
}
