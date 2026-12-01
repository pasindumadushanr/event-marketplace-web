"use client";

import { useEffect, useRef, useState } from "react";
import { Dialog } from "@base-ui/react/dialog";
import useEmblaCarousel from "embla-carousel-react";
import type { BusinessGalleryImage } from "@/types/business-profile";
import { ChevronLeft, ChevronRight, Expand, Image as ImageIcon, Play, X } from "lucide-react";

interface BusinessGalleryProps {
  gallery: BusinessGalleryImage[];
}

const carouselControl = "grid size-11 place-items-center rounded-full border border-slate-200 text-slate-600 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 disabled:opacity-30";
const viewerControl = "grid size-11 shrink-0 place-items-center rounded-full border border-white/25 text-white hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";
const mediaLabel = (item: BusinessGalleryImage, index: number) =>
  item.caption?.trim() || `Portfolio ${item.type === "VIDEO" ? "video" : "photo"} ${index + 1}`;

export function BusinessGallery({ gallery }: BusinessGalleryProps) {
  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: "start",
    loop: true,
  });
  const [navigation, setNavigation] = useState({ previous: false, next: false });
  const [active, setActive] = useState<number | null>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const activeItem = active === null ? undefined : gallery?.[active];

  useEffect(() => {
    if (!emblaApi) return;
    const sync = () => setNavigation({
      previous: emblaApi.canScrollPrev(),
      next: emblaApi.canScrollNext(),
    });
    sync();
    emblaApi.on("select", sync).on("reInit", sync);
    return () => { emblaApi.off("select", sync).off("reInit", sync); };
  }, [emblaApi]);

  function changeItem(direction: number) {
    if (gallery.length <= 1) return;
    setActive((index) =>
      index === null ? null : (index + direction + gallery.length) % gallery.length,
    );
  }

  if (!gallery || gallery.length === 0) {
    return (
      <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100 mb-8 overflow-hidden text-center py-16">
        <ImageIcon className="h-16 w-16 text-slate-200 mx-auto mb-4" />
        <h3 className="text-xl font-serif font-bold text-slate-900 mb-2">
          Portfolio Coming Soon
        </h3>
        <p className="text-slate-500 max-w-md mx-auto">
          This vendor hasn't uploaded any photos or videos to their gallery yet.
          Check back later to see their work!
        </p>
      </div>
    );
  }

  return (
    <Dialog.Root onOpenChangeComplete={(open) => {
      if (!open) {
        setActive(null);
        opener.current?.focus({ preventScroll: true });
      }
    }}>
      <section aria-label="Portfolio gallery" className="mb-8 overflow-hidden rounded-3xl border border-slate-100 bg-white p-5 shadow-sm sm:p-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="flex items-center gap-2 text-xl font-bold text-slate-900">
              <ImageIcon className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" /> Portfolio Gallery
            </h3>
            <p className="mt-1 text-sm text-slate-500">Select a photo or video to open it.</p>
          </div>
          {(navigation.previous || navigation.next) && (
            <div className="flex gap-2">
              <button type="button" aria-label="Scroll gallery left" disabled={!navigation.previous}
                onClick={() => emblaApi?.scrollPrev()} className={carouselControl}>
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
              <button type="button" aria-label="Scroll gallery right" disabled={!navigation.next}
                onClick={() => emblaApi?.scrollNext()} className={carouselControl}>
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>

        <div className="overflow-hidden" ref={emblaRef}>
          <div className="-ml-3 flex touch-pan-y sm:-ml-4">
            {gallery.map((item, index) => (
              <div key={item.id} className="min-w-0 flex-[0_0_100%] pl-3 sm:flex-[0_0_50%] sm:pl-4 xl:flex-[0_0_33.33%]">
                <Dialog.Trigger
                  type="button"
                  aria-label={`Open ${mediaLabel(item, index)}`}
                  aria-haspopup="dialog"
                  onClick={(event) => {
                    opener.current = event.currentTarget as HTMLButtonElement;
                    setActive(index);
                  }}
                  className="group relative block h-56 w-full cursor-zoom-in overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-emerald-700 sm:h-64"
                >
                  {item.type === "VIDEO" ? (
                    <video src={item.url} preload="metadata" muted playsInline aria-hidden="true"
                      className="pointer-events-none h-full w-full bg-slate-900 object-contain" />
                  ) : (
                    <img src={item.url} alt="" loading="lazy" draggable={false}
                      className="h-full w-full object-contain" />
                  )}
                  <span className="pointer-events-none absolute bottom-3 right-3 grid size-9 place-items-center rounded-full bg-slate-950/80 text-white group-hover:bg-slate-950" aria-hidden="true">
                    {item.type === "VIDEO" ? <Play size={16} /> : <Expand size={16} />}
                  </span>
                </Dialog.Trigger>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-[100] bg-slate-950/85" />
        <Dialog.Popup
          initialFocus={closeButton}
          finalFocus={opener}
          onKeyDown={(event) => {
            if (event.target instanceof HTMLVideoElement) return;
            if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
              event.preventDefault();
              changeItem(event.key === "ArrowLeft" ? -1 : 1);
            }
          }}
          className="fixed left-1/2 top-1/2 z-[101] flex h-[min(92dvh,60rem)] w-[calc(100%_-_1rem)] max-w-6xl -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-2xl border border-white/15 bg-slate-950 text-white shadow-2xl outline-none"
        >
          <div className="flex shrink-0 items-center justify-between gap-3 border-b border-white/15 p-3 sm:px-5">
            <Dialog.Title className="min-w-0 truncate text-sm font-semibold sm:text-base">Portfolio viewer</Dialog.Title>
            <Dialog.Close ref={closeButton} type="button" aria-label="Close portfolio viewer" className={viewerControl}>
              <X size={21} aria-hidden="true" />
            </Dialog.Close>
          </div>
          <Dialog.Description className="sr-only">View the full portfolio media. Use the arrow buttons to move between items.</Dialog.Description>
          {activeItem && active !== null && (
            <>
              <div className="relative min-h-0 flex-1 overflow-hidden px-2 py-2 sm:px-5">
                {activeItem.type === "VIDEO" ? (
                  <video key={activeItem.id} src={activeItem.url} controls playsInline preload="metadata" aria-label={mediaLabel(activeItem, active)}
                    className="h-full w-full object-contain" />
                ) : (
                  <img src={activeItem.url} alt={mediaLabel(activeItem, active)}
                    className="h-full w-full object-contain" />
                )}
              </div>
              <div
                className="flex shrink-0 items-center justify-between gap-3 border-t border-white/15 p-3 sm:px-5"
              >
                {gallery.length > 1 && <button type="button" aria-label="Previous gallery item" onClick={() => changeItem(-1)} className={viewerControl}>
                  <ChevronLeft size={21} aria-hidden="true" />
                </button>}
                <div aria-live="polite" className="min-w-0 flex-1 text-center text-sm">
                  {activeItem.caption && <p className="max-h-16 overflow-auto break-words font-medium">{activeItem.caption}</p>}
                  <p className="text-slate-300">{active + 1} of {gallery.length}</p>
                </div>
                {gallery.length > 1 && <button type="button" aria-label="Next gallery item" onClick={() => changeItem(1)} className={viewerControl}>
                  <ChevronRight size={21} aria-hidden="true" />
                </button>}
              </div>
            </>
          )}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
