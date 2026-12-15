/* eslint-disable @next/next/no-img-element */
"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  X,
  Sparkles,
  ArrowRight,
  Mail,
  Phone,
  Eye,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import api from "@/lib/api";

interface PrelaunchCoverProps {
  siteName?: string;
}

interface TimeRemaining {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isExpired: boolean;
}

// Official launch target: January 1, 2027 00:00:00 (Sri Lanka GMT+5:30)
const LAUNCH_DATE_MS = new Date("2027-01-01T00:00:00+05:30").getTime();
const dismissalKey = "nakathata_prelaunch_dismissed";

function calculateTimeRemaining(): TimeRemaining {
  const now = Date.now();
  const diff = LAUNCH_DATE_MS - now;

  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isExpired: true };
  }

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  return { days, hours, minutes, seconds, isExpired: false };
}

export function PrelaunchCover({
  siteName = "Nakathata.lk",
}: PrelaunchCoverProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [timeRemaining, setTimeRemaining] = useState<TimeRemaining | null>(null);

  // Customer Waitlist state
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [subscribeMessage, setSubscribeMessage] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    if (location.hash) return;
    try {
      if (sessionStorage.getItem(dismissalKey)) return;
    } catch {
      // The cover still works when browser storage is disabled.
    }

    const welcome = document.getElementById("home-welcome");
    const open = () => setTimeRemaining(calculateTimeRemaining());
    if (welcome?.hasAttribute("data-playing")) {
      const observer = new MutationObserver(() => {
        if (!welcome.hasAttribute("data-playing")) {
          observer.disconnect();
          open();
        }
      });
      observer.observe(welcome, { attributeFilter: ["data-playing"] });
      return () => observer.disconnect();
    }
    const frame = requestAnimationFrame(open);
    return () => cancelAnimationFrame(frame);
  }, []);

  const visible = timeRemaining !== null && !timeRemaining.isExpired;
  useEffect(() => {
    const cover = dialog.current;
    if (!visible || !cover) return;
    cover.showModal();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const timer = setInterval(() => setTimeRemaining(calculateTimeRemaining()), 1000);
    return () => {
      clearInterval(timer);
      document.body.style.overflow = previousOverflow;
      cover.close();
    };
  }, [visible]);

  const handleDismiss = () => {
    setTimeRemaining(null);
    try {
      sessionStorage.setItem(dismissalKey, "true");
    } catch {
      // Dismiss for this visit only.
    }
  };

  const handleNotifySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes("@")) {
      setSubscribeMessage("Please enter a valid email address.");
      setIsSuccess(false);
      return;
    }

    setIsSubmitting(true);
    setSubscribeMessage("");
    try {
      await api.post("/contact/newsletter", {
        email: email.trim().toLowerCase(),
        consent: true,
      });
      setIsSuccess(true);
      setSubscribeMessage(
        "✨ You're on the waitlist! We'll notify you on launch day.",
      );
      setEmail("");
    } catch {
      setIsSuccess(false);
      setSubscribeMessage("Could not save your email. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!visible) return null;

  return (
    <dialog
      ref={dialog}
      onCancel={handleDismiss}
      aria-label={`${siteName} Official Launch January 1, 2027`}
      className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto overscroll-contain bg-[#faf6f0] p-0 font-sans"
    >
      {/* =====================================================================
          BACKGROUND: CLEAN LUXURY WEDDING PHOTOGRAPH (WITHOUT BAKED-IN TEXT)
      ===================================================================== */}
      <div className="fixed inset-0 pointer-events-none">
        <img
          src="https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=2000&q=80"
          alt="Luxury Wedding Setting"
          className="h-full w-full object-cover object-center filter contrast-[1.02] brightness-[0.97]"
        />
        {/* Soft champagne-gold luminous overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#fbf8f2]/94 via-[#faf5eb]/88 to-[#f5eee0]/96" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(212,175,55,0.14)_0%,transparent_75%)]" />
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden select-none lg:fixed lg:[--spray:min(33vw,50vh)] lg:[--edge:min(0px,calc(50vw_-_23rem_-_var(--spray)))]"
      >
        {["left", "right"].map((side) => (
          <img
            key={side}
            src="/images/launch-lilies.webp"
            alt=""
            width={1024}
            height={1536}
            className={`absolute -top-2 w-[min(26vw,7rem)] opacity-90 saturate-75 max-lg:[mask-image:linear-gradient(black_55px,transparent_100px)] lg:w-[var(--spray)] ${
              side === "left"
                ? "-left-3 lg:left-[var(--edge)] lg:top-[15%] lg:-rotate-12"
                : "-right-3 -scale-x-100 lg:right-[var(--edge)] lg:top-[27%] lg:rotate-12"
            }`}
          />
        ))}
      </div>

      <div className="relative min-h-dvh flex flex-col gap-4 p-4 sm:px-8 max-w-6xl mx-auto">
        <button
          type="button"
          onClick={handleDismiss}
          className="inline-flex self-center lg:self-end items-center gap-2 rounded-full border border-[#183e38]/25 bg-white/80 px-4 py-3 text-xs font-bold text-[#183e38] hover:bg-white cursor-pointer"
        >
          Explore Website <X className="size-4" />
        </button>
        <div className="flex flex-col items-center text-center gap-5 max-w-3xl mx-auto w-full max-sm:gap-[clamp(1.25rem,3.4svh,2rem)] max-sm:py-3 max-sm:max-w-sm sm:my-auto">
          {/* Traditional Auspicious Badge */}
          <div className="hidden sm:inline-flex items-center gap-2 rounded-full border border-amber-600/30 bg-amber-500/10 px-4 py-1.5 text-[10px] sm:text-xs font-bold text-[#8a6b35] shadow-xs">
            <Sparkles className="size-4 text-amber-600" />
            <span>OFFICIAL PUBLIC LAUNCH • JANUARY 1, 2027</span>
          </div>

          <span className="sm:hidden text-sm font-medium text-[#785926]">
            Launching January 1, 2027
          </span>

          {/* Traditional Sri Lankan Wedding Heading & Typography */}
          <div className="space-y-3">
            <h1 className="text-[clamp(1.35rem,5.7vw,3rem)] font-serif font-black text-[#14382e] tracking-tight leading-[1.18]">
              A Grand New Beginning for <br />
              <span className="text-[#8a6b35] italic font-serif">
                Weddings in Sri Lanka
              </span>
            </h1>

            {/* Lotus Motif Divider */}
            <div className="hidden sm:flex items-center justify-center gap-2 text-[#8a6b35] pt-1">
              <span className="h-px w-12 sm:w-16 bg-gradient-to-r from-transparent to-[#8a6b35]/50" />
              <span className="text-xs uppercase tracking-widest font-serif font-bold text-[#8a6b35] max-sm:shrink-0 max-sm:text-[clamp(9px,2.8vw,12px)] max-sm:whitespace-nowrap">
                ✦ Wedding & Event Services ✦
              </span>
              <span className="h-px w-12 sm:w-16 bg-gradient-to-l from-transparent to-[#8a6b35]/50" />
            </div>

            <p className="max-sm:mx-auto max-sm:max-w-[32ch] max-sm:font-sans max-sm:not-italic max-sm:font-normal max-sm:text-[#46584f] max-sm:text-balance text-sm sm:text-base font-serif italic text-[#8a6b35] font-semibold">
              Personalised Sinhala Wedding Invitations & Curated Event Vendors
            </p>
          </div>

          <Link
            href="/vendor/register"
            className="inline-flex w-full max-w-sm items-center justify-center gap-2 rounded-2xl bg-[#14382e] hover:bg-[#0e261f] px-3 py-4 text-white text-sm sm:text-base font-bold sm:shadow-md max-sm:rounded-xl"
          >
            Are You a Vendor? Join Free
            <ArrowRight className="size-4 text-amber-300" />
          </Link>

          {/* ===============================================================
              LIVE COUNTDOWN TIMER CARDS (CHAMPAGNE GOLD & EMERALD)
          =============================================================== */}
          <div className="w-full max-w-2xl sm:pt-2">
            <p className="max-sm:sr-only text-[11px] font-bold uppercase tracking-[0.25em] text-[#8a6b35] mb-3">
              COUNTDOWN TO LAUNCH DAY
            </p>
            <div className="grid grid-cols-4 sm:gap-4 max-sm:divide-x max-sm:divide-[#8a6b35]/25 max-sm:rounded-2xl max-sm:bg-white/60 max-sm:py-4">
              {/* Days */}
              <div className="flex flex-col items-center justify-center sm:rounded-3xl sm:border sm:border-amber-900/15 sm:bg-white/95 sm:p-4 sm:shadow-md">
                <span className="text-2xl sm:text-4xl font-serif font-black tracking-tight text-[#14382e]">
                  {String(timeRemaining.days).padStart(2, "0")}
                </span>
                <span className="mt-1 text-xs max-sm:font-medium max-sm:text-[#46584f] sm:font-bold sm:uppercase sm:tracking-wider text-[#8a6b35]">
                  Days
                </span>
              </div>

              {/* Hours */}
              <div className="flex flex-col items-center justify-center sm:rounded-3xl sm:border sm:border-amber-900/15 sm:bg-white/95 sm:p-4 sm:shadow-md">
                <span className="text-2xl sm:text-4xl font-serif font-black tracking-tight text-[#14382e]">
                  {String(timeRemaining.hours).padStart(2, "0")}
                </span>
                <span className="mt-1 text-xs max-sm:font-medium max-sm:text-[#46584f] sm:font-bold sm:uppercase sm:tracking-wider text-[#8a6b35]">
                  Hours
                </span>
              </div>

              {/* Minutes */}
              <div className="flex flex-col items-center justify-center sm:rounded-3xl sm:border sm:border-amber-900/15 sm:bg-white/95 sm:p-4 sm:shadow-md">
                <span className="text-2xl sm:text-4xl font-serif font-black tracking-tight text-[#14382e]">
                  {String(timeRemaining.minutes).padStart(2, "0")}
                </span>
                <span className="mt-1 text-xs max-sm:font-medium max-sm:text-[#46584f] sm:font-bold sm:uppercase sm:tracking-wider text-[#8a6b35]">
                  Minutes
                </span>
              </div>

              {/* Seconds */}
              <div className="flex flex-col items-center justify-center sm:rounded-3xl sm:border sm:border-amber-900/15 sm:bg-white/95 sm:p-4 sm:shadow-md">
                <span className="text-2xl sm:text-4xl font-serif font-black tracking-tight text-[#8a6b35]">
                  {String(timeRemaining.seconds).padStart(2, "0")}
                </span>
                <span className="mt-1 text-xs max-sm:font-medium max-sm:text-[#46584f] sm:font-bold sm:uppercase sm:tracking-wider text-slate-500">
                  Seconds
                </span>
              </div>
            </div>
          </div>

          <div className="w-full max-w-md mx-auto space-y-4">
            {/* Subtle Divider */}
            <div className="hidden sm:flex items-center gap-3 pt-1">
              <span className="h-px flex-1 bg-amber-900/15" />
              <span className="text-[11px] uppercase tracking-wider font-semibold text-[#8a6b35]">
                or get notified on launch day
              </span>
              <span className="h-px flex-1 bg-amber-900/15" />
            </div>

            <p className="sm:hidden text-sm text-[#46584f]">Get an email when we launch</p>
            {/* 2. Customer Waitlist Form */}
            <div className="space-y-2">
              <form onSubmit={handleNotifySubmit} className="flex gap-2">
                <div className="relative flex-1">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400 pointer-events-none" />
                  <Input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    aria-label="Email for launch updates"
                    placeholder="Email address"
                    className="h-11 pl-10 rounded-xl bg-white text-slate-900 placeholder:text-slate-400 border-slate-200 text-xs sm:text-sm font-medium shadow-2xs"
                  />
                </div>
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="h-11 rounded-xl bg-[#8a6b35] hover:bg-[#73582a] text-white font-bold text-xs sm:text-sm px-5 shrink-0 shadow-2xs cursor-pointer"
                >
                  {isSubmitting ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    "Notify Me"
                  )}
                </Button>
              </form>

              {subscribeMessage && (
                <p
                  className={`text-xs text-center font-semibold pt-1 ${
                    isSuccess ? "text-emerald-700" : "text-amber-700"
                  }`}
                >
                  {subscribeMessage}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* =====================================================================
            FOOTER: DIRECT CLOSE LINK & CONTACT SUPPORT
        ===================================================================== */}
        <footer className="max-sm:mt-auto flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-amber-900/10 pt-4 text-xs text-slate-500">
          <p>© 2026 {siteName}. Sri Lanka&apos;s Wedding Marketplace.</p>

          <div className="flex flex-wrap justify-center items-center gap-3">
            <a
              href="https://wa.me/94760762353"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#183e38] transition flex items-center gap-1 font-semibold"
            >
              <Phone className="size-3 text-[#183e38]" /> WhatsApp Support: 076
              076 2353
            </a>
            <span className="hidden sm:inline">•</span>
            <button
              type="button"
              onClick={handleDismiss}
              className="text-[#183e38] font-bold underline underline-offset-4 hidden sm:flex items-center gap-1 cursor-pointer"
            >
              <Eye className="size-3" /> Close and View Website
            </button>
          </div>
        </footer>
      </div>
    </dialog>
  );
}
