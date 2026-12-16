"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

// Source coordinates in the 1600 x 800 procession. Each section has its own
// beat, with pairs of feet bending from the same stationary hem.
const groups = [
  [0, 203, 107, 146], [203, 403, 250, 293, 326, 361],
  [403, 535, 441, 471, 502], [535, 974, 610, 655, 709, 801, 877],
  [974, 1220, 1106, 1157], [1220, 1419, 1278, 1318, 1371],
  [1419, 1600, 1461, 1503, 1544],
];
const artwork = "/images/welcome-gold-perahera.webp";

// Key out the neutral paper once, before animating. Unlike multiply blending,
// this keeps the ivory garments opaque in front of the rear pillar.
function foreground(source: HTMLImageElement) {
  const layer = document.createElement("canvas");
  const { naturalWidth: width, naturalHeight: height } = source;
  layer.width = width;
  layer.height = height;
  const context = layer.getContext("2d")!;
  context.drawImage(source, 0, 0);
  const pixels = context.getImageData(0, 0, width, height);
  const { data } = pixels;
  for (let i = 0; i < data.length; i += 4) {
    const light = Math.min(data[i], data[i + 1], data[i + 2]);
    if (light > 238) data[i + 3] = Math.min(data[i + 3], (249 - light) * 24);
  }
  context.putImageData(pixels, 0, 0);
  return layer;
}

export function Perahera({ torana = false }: { torana?: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [paused, setPaused] = useState(false);
  const elapsed = useRef(0);

  useEffect(() => {
    const element = canvas.current;
    const ctx = element?.getContext("2d");
    if (!element || !ctx) return;
    const source = new Image();
    let image: CanvasImageSource = source;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0, previous = 0, visible = false, ready = false;

    function draw(c: CanvasRenderingContext2D, time: number) {
      c.clearRect(0, 0, 1760, 528);
      c.save();
      c.translate(80, -226);
      const beat = time * Math.PI * 2 / 1.45;
      for (const x of [493, 1103]) {
        c.save();
        c.translate(x, 314);
        c.rotate(Math.sin(time * .55) * (x === 493 ? .12 : -.12));
        c.drawImage(image, x - 78, 236, 156, 156, -78, -78, 156, 156);
        c.restore();
      }
      c.fillStyle = "#a26038";
      c.fillRect(-80, 744, 1760, 2);
      const offset = (time * 39) % 1760;
      for (const origin of [-offset, 1760 - offset]) {
        groups.forEach(([left, right, ...legs], index) => {
          if (origin + right < -80 || origin + left > 1680) return;
          const phase = beat + index * .83;
          const lift = 3 * Math.sin(phase * 2);
          const top = left === 0 ? 380 : 393;
          const hem = left === 535 ? 682 : 692;
          const split = [left, ...legs, right];
          c.save();
          c.translate(origin, 0);
          // Sway the parasol and flag from their handles, and swing the trunk.
          const pivot = left === 0 || left === 203 || left === 1220 ? 514 : top;
          if (pivot > top) {
            // The parasol extends past its bearer's section.
            const start = left === 203 ? 225 : left;
            const end = left === 0 ? 225 : right;
            c.save();
            c.transform(1, 0, .045 * Math.sin(phase), 1, 0, lift);
            c.translate(-.045 * Math.sin(phase) * pivot, 0);
            c.drawImage(image, start, top, end-start, pivot-top, start, top, end-start, pivot-top);
            c.restore();
          }
          if (left === 535) {
            c.drawImage(image, left, pivot, right-left, 575-pivot, left, pivot+lift, right-left, 575-pivot);
            c.drawImage(image, 603, 575, right-603, hem-575, 603, 575+lift, right-603, hem-575);
            c.save();
            const swing = .085 * Math.sin(phase);
            c.transform(1, 0, swing, 1, -575*swing, lift);
            c.drawImage(image, left, 575, 68, hem-575, left, 575, 68, hem-575);
            c.restore();
          } else {
            c.drawImage(image, left, pivot, right-left, hem-pivot, left, pivot+lift, right-left, hem-pivot);
          }
          for (let i = 0; i < split.length - 1; i++) {
            const x = split[i], width = split[i+1] - x;
            const stride = phase + i * Math.PI;
            const step = left === 974 && i === 0 ? 0 : 1;
            const shear = step * .12 * Math.sin(stride);
            const scale = 1 - (lift + step * 6 * Math.max(0, -Math.cos(stride))) / (744 - hem);
            c.save();
            c.translate(0, hem + lift);
            c.transform(1, 0, shear, scale, 0, 0);
            c.drawImage(image, x, hem, width, 744-hem, x, 0, width, 744-hem);
            c.restore();
          }
          c.restore();
        });
      }
      c.restore();
    }

    const tick = (now: number) => {
      if (now - previous >= 1000 / 30) {
        if (previous) elapsed.current += Math.min(now - previous, 100) / 1000;
        previous = now;
        draw(ctx, elapsed.current);
      }
      frame = requestAnimationFrame(tick);
    };
    const sync = () => {
      cancelAnimationFrame(frame);
      previous = 0;
      if (!visible || !ready || document.hidden) return;
      draw(ctx, elapsed.current);
      if (!paused && !motion.matches) frame = requestAnimationFrame(tick);
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(element);
    motion.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    source.onload = () => {
      if (torana) image = foreground(source);
      ready = true;
      sync();
    };
    source.src = artwork;
    return () => {
      observer.disconnect();
      source.onload = null;
      motion.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
      cancelAnimationFrame(frame);
    };
  }, [paused, torana]);

  return (
    <div className="relative mt-10 w-full sm:mt-11">
      {torana && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 right-[14%] left-[-14%] bg-[url('/images/home-perahera-pillars.svg')] bg-contain bg-no-repeat opacity-55 [clip-path:inset(0_0_0_94%)]" />
      )}
      <div className={`aspect-[10/3] overflow-hidden [clip-path:inset(0_2.8%)] ${torana ? "mix-blend-normal" : "mix-blend-multiply"}`}>
        <canvas ref={canvas} width={1760} height={528} aria-hidden="true"
          className={`h-full w-full ${torana ? "" : "[mask-image:linear-gradient(90deg,transparent,black_5%,black_95%,transparent)]"}`} />
      </div>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[url('/images/home-perahera-pillars.svg')] bg-contain bg-no-repeat" />
      {torana && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[url('/images/home-torana.svg')] bg-contain bg-right bg-no-repeat" />
      )}
      <button type="button" onClick={() => setPaused(!paused)}
        aria-label={paused ? "Play wedding procession" : "Pause wedding procession"}
        className={`absolute ${torana ? "right-[21%] -top-8 sm:top-0" : "right-0 -top-8 sm:-top-4 lg:top-0"} grid size-9 cursor-pointer place-items-center rounded-full border border-[#e7d7c2] text-[#81582c] hover:bg-white motion-reduce:hidden`}>
        {paused ? <Play size={14} /> : <Pause size={14} />}
      </button>
    </div>
  );
}
