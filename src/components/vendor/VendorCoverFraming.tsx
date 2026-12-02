"use client";

import { useRef } from "react";
import type { PointerEvent } from "react";
import {
  DEFAULT_VENDOR_COVER_FRAME,
  normalizeVendorCoverFrame,
  vendorCoverStyle,
  type VendorCoverFrame,
} from "@/lib/vendor-cover-frame";

export function VendorCoverFraming({
  src,
  value,
  onChange,
}: {
  src: string;
  value: unknown;
  onChange: (value: VendorCoverFrame) => void;
}) {
  const frame = normalizeVendorCoverFrame(value);
  const image = useRef<HTMLImageElement>(null);
  const drag = useRef<{
    id: number;
    x: number;
    y: number;
    frame: VendorCoverFrame;
    extraX: number;
    extraY: number;
  } | null>(null);

  function beginDrag(event: PointerEvent<HTMLDivElement>) {
    const photo = image.current;
    if (
      frame.mode !== "fill" ||
      !photo?.naturalWidth ||
      !event.isPrimary ||
      event.button !== 0
    )
      return;
    const { width, height } = event.currentTarget.getBoundingClientRect();
    const scale =
      (Math.max(width / photo.naturalWidth, height / photo.naturalHeight) *
        frame.zoom) /
      100;
    drag.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      frame,
      extraX: photo.naturalWidth * scale - width,
      extraY: photo.naturalHeight * scale - height,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function move(event: PointerEvent<HTMLDivElement>) {
    const start = drag.current;
    if (!start || start.id !== event.pointerId) return;
    onChange(
      normalizeVendorCoverFrame({
        ...start.frame,
        x:
          start.extraX > 1
            ? start.frame.x - ((event.clientX - start.x) * 100) / start.extraX
            : start.frame.x,
        y:
          start.extraY > 1
            ? start.frame.y - ((event.clientY - start.y) * 100) / start.extraY
            : start.frame.y,
      }),
    );
  }

  if (!src) return null;
  return (
    <fieldset className="min-w-0 space-y-3 rounded-xl border border-[#e4e9e0] p-3">
      <legend className="px-1 text-sm font-semibold text-[#294737]">
        Cover on vendor cards
      </legend>
      <p className="text-xs text-slate-600">
        Preview how your cover looks on Home and Find Vendors. A 1200 × 960 px
        image fills this frame without cropping. Your wide profile banner uses
        the original.
      </p>
      <div className="grid grid-cols-2 gap-2">
        {(
          [
            ["fit", "Fit full image"],
            ["fill", "Fill the frame"],
          ] as const
        ).map(([mode, label]) => (
          <button
            key={mode}
            type="button"
            aria-pressed={frame.mode === mode}
            className="min-h-11 rounded-lg border border-[#dde5db] px-2 py-2 text-xs font-semibold aria-pressed:border-[#355746] aria-pressed:bg-[#edf2eb] aria-pressed:text-[#294737]"
            onClick={() => {
              if (frame.mode !== mode)
                onChange({ ...DEFAULT_VENDOR_COVER_FRAME, mode });
            }}
          >
            {label}
          </button>
        ))}
      </div>
      <div
        data-testid="vendor-cover-framing-preview"
        className={`relative mx-auto aspect-[5/4] w-full max-w-72 overflow-hidden rounded-xl bg-[#f2eee6] ${frame.mode === "fill" ? "touch-none cursor-grab active:cursor-grabbing" : ""}`}
        onPointerDown={beginDrag}
        onPointerMove={move}
        onLostPointerCapture={() => {
          drag.current = null;
        }}
      >
        <img
          ref={image}
          src={src}
          alt="Vendor card cover preview"
          draggable={false}
          className="pointer-events-none absolute inset-0 size-full select-none"
          style={vendorCoverStyle(frame)}
        />
      </div>
      {frame.mode === "fill" && (
        <div className="space-y-2">
          <p className="text-xs text-slate-600">
            Drag to position your photo, or use the sliders.
          </p>
          {(
            [
              ["zoom", "Zoom", 100, 250],
              ["x", "Horizontal position", 0, 100],
              ["y", "Vertical position", 0, 100],
            ] as const
          ).map(([key, label, min, max]) => (
            <label
              key={key}
              className="block text-xs font-medium text-slate-700"
            >
              {label}
              {key === "zoom" ? ` · ${frame.zoom}%` : ""}
              <input
                type="range"
                min={min}
                max={max}
                value={frame[key]}
                className="mt-1 block h-7 w-full accent-[#355746]"
                onChange={(e) =>
                  onChange({ ...frame, [key]: e.currentTarget.valueAsNumber })
                }
              />
            </label>
          ))}
          <button
            type="button"
            className="min-h-10 text-xs font-semibold text-[#355746] underline"
            onClick={() =>
              onChange({ ...DEFAULT_VENDOR_COVER_FRAME, mode: "fill" })
            }
          >
            Reset position and zoom
          </button>
        </div>
      )}
    </fieldset>
  );
}
