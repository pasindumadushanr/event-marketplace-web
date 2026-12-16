/* eslint-disable @next/next/no-img-element */
"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import api from "@/lib/api";
import styles from "./PrelaunchCover.module.css";

interface PrelaunchCoverProps {
  theme: "gold" | "pink";
  preview?: boolean;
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
  theme: initialTheme,
  preview = false,
  siteName = "Nakathata.lk",
}: PrelaunchCoverProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [theme, setTheme] = useState(initialTheme);
  const [timeRemaining, setTimeRemaining] = useState<TimeRemaining | null>(null);

  // Customer Waitlist state
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [subscribeMessage, setSubscribeMessage] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    if (location.hash) return;
    try {
      const replay = process.env.NODE_ENV === "development" && new URLSearchParams(location.search).get("preview") === "welcome";
      if (!preview && !replay && sessionStorage.getItem(dismissalKey)) return;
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
  }, [preview]);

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
    if (preview) return window.location.replace("/");
    setTimeRemaining(null);
    try {
      sessionStorage.setItem(dismissalKey, "true");
    } catch {
      // Dismiss for this visit only.
    }
  };

  const handleNotifySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (preview) {
      setSubscribeMessage("Preview only — no email saved.");
      return;
    }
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
      className={styles.cover}
      data-theme={theme}
    >
      <div className={styles.frame}>
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div className={styles.brand}>
            <svg viewBox="0 0 40 42" width="32" height="34" aria-hidden="true">
              <path fill="#a74962" d="M20 1Q33 14 20 30Q7 14 20 1Z" />
              <path fill="currentColor" d="M1 11Q14 13 19 32Q3 30 1 11M39 11Q26 13 21 32Q37 30 39 11" />
              <path fill="#9b6b30" d="M10 35Q20 39 30 35Q20 46 10 35" />
            </svg>
            <span>Nakathata<span className="text-[#94652f]">.lk</span></span>
          </div>
          <div className={styles.themeSwitch} role="group" aria-label="Launch theme">
            {(["gold", "pink"] as const).map((choice) => (
              <button
                key={choice}
                type="button"
                aria-pressed={theme === choice}
                onClick={() => setTheme(choice)}
              >
                {choice === "gold" ? "Gold" : "Pink"}
              </button>
            ))}
          </div>
          <button type="button" onClick={handleDismiss} className={styles.explore}>
            Explore Website
          </button>
        </header>

        <div className={styles.hero}>
          {theme === "gold" && (
            <svg width="0" height="0" className="absolute" aria-hidden="true">
              <filter id="bridal-gold" colorInterpolationFilters="sRGB">
                {/* Select bright pink details without tinting skin or burgundy velvet. */}
                <feColorMatrix in="SourceGraphic" result="rose" type="matrix"
                  values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  3 -21 18 0 .4" />
                <feColorMatrix in="SourceGraphic" result="saturated"
                  values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  12 -12 0 0 -.02" />
                <feColorMatrix in="SourceGraphic"
                  values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 6 0 -1.35" />
                <feComposite in2="saturated" operator="in" result="bright" />
                <feComposite in="rose" in2="bright" operator="in" result="mask" />
                <feColorMatrix in="SourceGraphic" values="
                  .74 .25 .01 0 0
                  .62 .37 .01 0 -.02
                  .48 .51 .01 0 -.06
                  0 0 0 1 0" />
                <feComposite in2="mask" operator="in" />
                <feComposite in2="SourceGraphic" operator="over" />
              </filter>
            </svg>
          )}
          <img
            src="/images/launch-pink-couple.webp"
            alt=""
            width={1024}
            height={1536}
            className={styles.portrait}
          />
          <div className={styles.details}>
            <p className="font-bold text-[#795328]">Launching January 1, 2027</p>
            <h1>
              A Grand New Beginning
              <em className="block text-[#795328]">for Weddings in Sri Lanka</em>
            </h1>
            <p className="leading-relaxed text-[#604e50]">
              Personalised Sinhala Wedding Invitations<br /> &amp; Curated Event Vendors
            </p>
            <Link href="/vendor/register" className={styles.join}>
              Are You a Vendor? Join Free <ArrowRight className="size-4" />
            </Link>
            <div className={styles.timer} role="timer" aria-label="Countdown to launch day">
              {(["days", "hours", "minutes", "seconds"] as const).map(unit => (
                <div key={unit}>
                  <strong>{String(timeRemaining[unit]).padStart(2, "0")}</strong>
                  <span className="capitalize">{unit}</span>
                </div>
              ))}
            </div>
            <form onSubmit={handleNotifySubmit} className="w-full">
              <label htmlFor="launch-email" className="mb-3 block">Get an email when we launch</label>
              <div className="flex gap-2">
                <Input
                  id="launch-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email address"
                  className="h-11 min-w-0 flex-1 rounded-xl border-[#e4d4cc] bg-white px-4 text-base shadow-none"
                />
                <Button type="submit" disabled={isSubmitting} className="h-11 rounded-xl bg-[#803c51] px-5 text-white hover:bg-[#662e40] md:px-7">
                  {isSubmitting ? <Loader2 aria-label="Submitting" className="size-4 animate-spin" /> : "Notify Me"}
                </Button>
              </div>
              {subscribeMessage && (
                <p role="status" className={isSuccess ? "mt-2 text-emerald-800" : "mt-2 text-red-800"}>
                  {subscribeMessage}
                </p>
              )}
            </form>
          </div>
        </div>

        <footer className="flex flex-col items-center justify-between gap-2 border-t border-[#e8d9d5] pt-3 text-xs md:flex-row md:pt-5">
          <p className="text-[10px] text-[#645457] sm:text-xs">© 2026 {siteName}. Sri Lanka&apos;s Wedding Marketplace.</p>
          <a href="https://wa.me/94760762353" target="_blank" rel="noopener noreferrer" className="font-bold hover:underline">
            WhatsApp Support: 076 076 2353
          </a>
        </footer>
      </div>
    </dialog>
  );
}
