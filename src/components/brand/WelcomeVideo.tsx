"use client";

import { useEffect, useRef } from "react";

export function WelcomeVideo({ className }: { className: string }) {
  const player = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = player.current;
    if (!video || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Keep the still portrait if autoplay is blocked.
    void video.play().catch(() => {});
  }, []);

  return (
    <video
      ref={player}
      className={className}
      src="/images/ayubowan-540.mp4"
      poster="/images/ayubowan-poster.webp"
      width={540}
      height={810}
      preload="none"
      muted
      playsInline
      disablePictureInPicture
      aria-hidden="true"
    />
  );
}
