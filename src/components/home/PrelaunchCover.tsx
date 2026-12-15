/* eslint-disable @next/next/no-img-element */
"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowRight, Loader2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import api from "@/lib/api";
import styles from "./PrelaunchCover.module.css";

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
      const preview = process.env.NODE_ENV === "development" && new URLSearchParams(location.search).get("preview") === "welcome";
      if (!preview && sessionStorage.getItem(dismissalKey)) return;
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
      className={`${styles.cover} fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto overscroll-contain p-0 font-sans text-[#532f38]`}
    >
      <div className="mx-auto flex min-h-dvh max-w-[1220px] flex-col gap-4 px-[6vw] py-4 md:gap-7 md:px-[5vw] md:py-7">
        <button
          type="button"
          onClick={handleDismiss}
          className="inline-flex cursor-pointer items-center gap-1 self-center rounded-full border border-[#cbb58e] bg-white/60 px-5 py-2.5 text-xs font-semibold text-[#79384c] hover:bg-white md:self-end md:px-7 md:text-sm"
        >
          Explore Website <X className="size-3" />
        </button>

        <div className="flex flex-col items-center gap-3 max-md:grow md:my-auto md:grid md:grid-cols-[36%_1fr] md:justify-items-center md:gap-[5%]">
          <div className={styles.portrait}>
            <img
              src="/images/launch-couple.webp"
              alt=""
              width={720}
              height={1080}
              className="relative z-10 h-full w-full object-contain"
            />
          </div>
          <div className="flex w-full min-w-0 flex-col items-center gap-3 text-center max-md:grow max-md:justify-evenly md:items-start md:gap-5 md:text-left">
            <p className="rounded-full border border-[#dfbd75] bg-linear-to-r from-[#f9e7b8] via-[#fffaf0] to-[#f9e7b8] px-5 py-1 text-[10px] font-bold uppercase text-[#795729] md:px-9 md:py-1.5 md:text-xs">
              Official public launch · January 1, 2027
            </p>
            <h1 className="text-[clamp(1.32rem,6.8vw,2.3rem)] font-normal leading-[1.12] tracking-tight md:text-[clamp(1.85rem,3.75vw,3.25rem)]" style={{fontFamily: 'Georgia, "Times New Roman", serif'}}>
              A Grand New Beginning for
              <em className="block text-[#87662f]">Weddings in Sri Lanka</em>
            </h1>
            <p className="text-xs leading-relaxed text-[#645457] md:text-base">
              Personalised Sinhala Wedding Invitations<br /> &amp; Curated Event Vendors
            </p>
            <Link
              href="/vendor/register"
              className="inline-flex max-w-full items-center justify-center gap-1 rounded-xl bg-[#803c51] px-7 py-3 text-sm font-semibold text-white hover:bg-[#662e40] md:w-80 md:py-3.5 md:text-base"
            >
              Are You a Vendor? Join Free <ArrowRight className="size-4" />
            </Link>
            <div className="w-full max-w-md pt-1 md:pt-2">
              <p className="mb-2 text-[10px] font-bold uppercase tracking-wide text-[#795729] md:mb-3 md:text-xs">
                Countdown to launch day
              </p>
              <div className="grid grid-cols-4 gap-1.5 md:gap-2.5" role="timer">
                {(["days", "hours", "minutes", "seconds"] as const).map(unit => (
                  <div key={unit} className="flex flex-col items-center gap-1 rounded-xl border border-[#ead19a] bg-white py-2.5 shadow-[0_5px_16px_#a16c1410] md:py-3">
                    <span className="font-serif text-xl font-bold text-[#803c51] tabular-nums md:text-3xl">
                      {String(timeRemaining[unit]).padStart(2, "0")}
                    </span>
                    <span className="text-[9px] font-semibold uppercase text-[#60494d] md:text-[10px]">{unit}</span>
                  </div>
                ))}
              </div>
            </div>
            <form onSubmit={handleNotifySubmit} className="flex w-full max-w-md gap-2 md:gap-3">
              <Input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email address"
                aria-label="Email for launch updates"
                className="h-11 min-w-0 flex-1 rounded-xl border-[#dfc997] bg-white px-4 text-base text-[#532f38] shadow-none"
              />
              <Button type="submit" disabled={isSubmitting} className="h-11 rounded-xl bg-[#803c51] px-5 text-white hover:bg-[#662e40] md:px-7">
                {isSubmitting ? <Loader2 aria-label="Submitting" className="size-4 animate-spin" /> : "Notify Me"}
              </Button>
            </form>
            {subscribeMessage && (
              <p role="status" className={isSuccess ? "text-sm text-emerald-800" : "text-sm text-red-800"}>
                {subscribeMessage}
              </p>
            )}
          </div>
        </div>

        <footer className="flex justify-center border-t border-[#dfc997] pt-3 text-xs md:justify-between md:pt-5">
          <p className="hidden text-[#645457] md:block">© 2026 {siteName}. Sri Lanka&apos;s Wedding Marketplace.</p>
          <a href="https://wa.me/94760762353" target="_blank" rel="noopener noreferrer" className="font-semibold text-[#79384c] hover:underline">
            WhatsApp Support: 076 076 2353
          </a>
        </footer>
      </div>
    </dialog>
  );
}
