export type VendorCoverFrame = {
  mode: "fit" | "fill";
  x: number;
  y: number;
  zoom: number;
};

export const DEFAULT_VENDOR_COVER_FRAME: VendorCoverFrame = {
  mode: "fit",
  x: 50,
  y: 50,
  zoom: 100,
};

export const DEFAULT_PROFILE_BANNER_FRAME: VendorCoverFrame = {
  ...DEFAULT_VENDOR_COVER_FRAME,
  mode: "fill",
};

export function profileBannerFrame(value: unknown): VendorCoverFrame {
  const frame = normalizeVendorCoverFrame(value);
  return frame.mode === "fill" ? frame : DEFAULT_PROFILE_BANNER_FRAME;
}

export function normalizeVendorCoverFrame(value: unknown): VendorCoverFrame {
  if (
    !value ||
    typeof value !== "object" ||
    !("mode" in value) ||
    value.mode !== "fill"
  )
    return DEFAULT_VENDOR_COVER_FRAME;
  const frame = value as Partial<VendorCoverFrame>;
  const bounded = (n: unknown, min: number, max: number, fallback: number) =>
    typeof n === "number" && Number.isFinite(n)
      ? Math.round(Math.max(min, Math.min(max, n)))
      : fallback;
  return {
    mode: "fill",
    x: bounded(frame.x, 0, 100, 50),
    y: bounded(frame.y, 0, 100, 50),
    zoom: bounded(frame.zoom, 100, 250, 100),
  };
}

export function vendorCoverStyle(value: unknown) {
  const frame = normalizeVendorCoverFrame(value);
  const position = `${frame.x}% ${frame.y}%`;
  return frame.mode === "fill"
    ? {
        objectFit: "cover" as const,
        objectPosition: position,
        transform: `scale(${frame.zoom / 100})`,
        transformOrigin: position,
      }
    : { objectFit: "contain" as const };
}
