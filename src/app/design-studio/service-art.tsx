import { Portrait, TableArt } from "./board";
import { fresh } from "./engine";

export const services = [
  { title: "Draw Your Seat", href: "#draw-your-seat" },
  { title: "Draw Yourself", href: "#draw-yourself" },
  { title: "Fingerprint", href: "#fingerprints" },
  { title: "Wedding Crossword", href: "#crossword" },
] as const;

export function ServiceArt({ service }: { service: (typeof services)[number] }) {
  if (service.href === "#draw-yourself")
    return (
      <svg className="service-art" viewBox="0 0 240 140" aria-hidden="true" color="#824356">
        {Array.from({ length: 6 }, (_, i) => (
          <g key={i} transform={`translate(${64 + (i % 3) * 56} ${12 + Math.floor(i / 3) * 62})`}>
            <Portrait />
          </g>
        ))}
      </svg>
    );
  if (service.href === "#fingerprints")
    return (
      <svg className="service-art" viewBox="0 0 240 140" aria-hidden="true">
        <image
          href="/images/guestbooks/peacock.png"
          x="76"
          y="4"
          width="88"
          height="132"
        />
      </svg>
    );
  const words = [
    "  V    ",
    "  O  L ",
    "  W  O ",
    "  SAVE ",
    "     E ",
    "       ",
  ];
  return (
    <svg aria-hidden="true" className="service-art" viewBox="0 0 240 140">
      {service.href === "#draw-your-seat" ? (
        <g transform="translate(120 70) scale(.32)" fontWeight="400">
          <TableArt
            shape="Round"
            table={fresh(1, 10, true).tables[0]}
            theme="Ivory"
            across={5}
          />
        </g>
      ) : (
        <g transform="translate(56 19)">
          {words.map((row, y) =>
            row.split("").map((letter, x) =>
              letter === " " ? null : (
                <g key={x} transform={`translate(${17 * x} ${17 * y})`}>
                  <rect
                    width="17"
                    height="17"
                    fill={x === 5 ? "#f5dfdc" : "white"}
                    stroke="#b48765"
                  />
                  <text
                    x="8.5"
                    y="12.5"
                    fontFamily="Georgia"
                    fontSize="12"
                    textAnchor="middle"
                    fill="#803d52"
                  >
                    {letter}
                  </text>
                </g>
              ),
            ),
          )}
          <path fill="#a64759" d="M14 40C-11 25 8 15 14 24C21 15 38 25 14 40" />
        </g>
      )}
    </svg>
  );
}
