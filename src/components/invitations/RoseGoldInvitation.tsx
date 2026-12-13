"use client";

/* eslint-disable @next/next/no-img-element */
import { ArrowDown, MapPin, MessageCircle, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { InvitationContent } from "@/lib/invitations";
import { whatsappUrl } from "@/lib/whatsapp";
import styles from "./RoseGoldInvitation.module.css";

const assets = "/invitation-assets/w10";
const subscribe = () => () => {};
const clientReady = () => true;
const serverReady = () => false;
const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Colombo",
});
const timeFormat = new Intl.DateTimeFormat("en-GB", {
  hour: "numeric", minute: "2-digit", hour12: true, timeZone: "Asia/Colombo",
});

function directionsLink(value: string) {
  try {
    const url = new URL(value);
    if (url.protocol === "https:" && !url.username && !url.password &&
      ["maps.google.com", "www.google.com", "google.com", "maps.app.goo.gl", "goo.gl"].includes(url.hostname))
      return url.href;
  } catch { /* A draft may not have a complete link yet. */ }
}

type Stage = "sealed" | "opening" | "oval" | "arch" | "couple";

export function RoseGoldInvitation({ content, demo = false, preview = false }: {
  content: InvitationContent; demo?: boolean; preview?: boolean;
}) {
  const ready = useSyncExternalStore(subscribe, clientReady, serverReady);
  const [stage, setStage] = useState<Stage>("sealed");
  const [hint, setHint] = useState(false);
  const film = useRef<HTMLVideoElement>(null);
  const cover = useRef<HTMLButtonElement>(null);
  const details = useRef<HTMLElement>(null);
  const skip = useRef<HTMLButtonElement>(null);
  const first = content.partnerOne || "First partner";
  const second = content.partnerTwo || "Second partner";
  const names = `${first} & ${second}`;
  const initials = `${Array.from(first)[0]} & ${Array.from(second)[0]}`;
  const date = new Date(content.weddingAt);
  const dated = Number.isFinite(date.getTime());
  const map = directionsLink(content.mapUrl);
  const photos = [...new Set([content.couplePhoto, ...content.gallery].filter(Boolean))];
  const rsvp = whatsappUrl(content.rsvpPhone,
    `Thank you for inviting me to your wedding, ${names}!\n\nGuest name: \nAttending: Yes / No\nNumber of guests: `);

  useEffect(() => {
    if (stage === "opening") {
      skip.current?.focus({ preventScroll: true });
      // A blocked, stalled or unsupported video must never lock the invitation.
      const timer = window.setTimeout(() => setStage("oval"), 10000);
      return () => window.clearTimeout(timer);
    }
    if (stage === "oval" || stage === "arch") {
      const timer = window.setTimeout(() => setStage(stage === "oval" ? "arch" : "couple"), 5500);
      return () => window.clearTimeout(timer);
    }
  }, [stage]);

  function showDetails() {
    setStage("couple");
    requestAnimationFrame(() => {
      details.current?.focus({ preventScroll: true });
      details.current?.scrollIntoView({ block: "start", behavior: "instant" });
    });
  }

  function open() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      showDetails();
      return;
    }
    setStage("opening");
    film.current?.play().catch(() => setStage(current => current === "opening" ? "oval" : current));
  }

  function replay() {
    setHint(false);
    setStage("sealed");
    requestAnimationFrame(() => {
      cover.current?.focus({ preventScroll: true });
      cover.current?.scrollIntoView({ block: "center", behavior: "instant" });
    });
  }

  const opened = stage !== "sealed" && stage !== "opening";
  return (
    <main className={styles.page} data-wedding-theme="W10" data-stage={stage} data-preview={preview}>
      <div className={styles.theatre}>
        <div className={styles.frame}>
          {!opened ? (
            <video ref={film} muted playsInline preload="none" aria-hidden="true"
              poster={`${assets}/cover.webp`} src={`${assets}/envelope.mp4`}
              onEnded={() => setStage("oval")} />
          ) : (
            <div aria-hidden="true" className={styles.scenes}>
              <div className={styles.oval}>
                <div className={styles.inscription}>
                  <p className={styles.label}>Save the Date</p>
                  {Math.max(first.length, second.length) > 12
                    ? <p className={styles.script}>{initials}</p>
                    : <p className={styles.script}><bdi>{first}</bdi><i>&amp;</i><bdi>{second}</bdi></p>}
                  {dated && <p>{dateFormat.format(date)}</p>}
                </div>
              </div>
              <div className={styles.arch}>
                <div className={styles.inscription}>
                  <p className={styles.script}>With love</p>
                  <span className={styles.rule}>✦</span>
                  <p dir="auto">{content.welcome && content.welcome.length <= 100
                    ? content.welcome : "Together with our families, we invite you to celebrate our wedding."}</p>
                </div>
              </div>
              <div className={styles.couple}>
                <div className={styles.inscription}>
                  <p className={styles.script}>Join us</p>
                  {dated && <p>{dateFormat.format(date)}<br />{timeFormat.format(date)}</p>}
                  {content.venue && content.venue.length <= 40 && <p dir="auto">{content.venue}</p>}
                </div>
              </div>
              <div className={styles.petals}>{Array.from({ length: 10 }, (_, i) => <i key={i} />)}</div>
            </div>
          )}
          {stage === "sealed" ? (
            <button className={styles.seal} ref={cover} onClick={open} type="button" disabled={!ready}>
              <span aria-hidden="true" className={styles.monogram}>{initials}</span>
              <span className={styles.action}>Open invitation</span>
              {demo && <small>Demo · Sample wedding details</small>}
            </button>
          ) : (
            <button ref={skip} className={styles.skip} onClick={showDetails} type="button">
              {stage === "opening" ? "Skip intro" : "Wedding details"} <ArrowDown size={15} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {opened && (
        <article ref={details} tabIndex={-1} className={styles.paper} aria-label="Wedding invitation">
          <header data-long-name={first.length > 6 || second.length > 10}>
            <p className={styles.label}>The wedding of</p>
            <h1 className={styles.script}><bdi>{first}</bdi> <i>&amp;</i> <bdi>{second}</bdi></h1>
            {content.welcome && <p dir="auto">{content.welcome}</p>}
          </header>
          <span className={styles.rule} aria-hidden="true">✦</span>
          {dated && <time dateTime={content.weddingAt}>
            {dateFormat.format(date)} <span>{timeFormat.format(date)} · Sri Lanka</span>
          </time>}
          {content.venue && <h2 dir="auto">{content.venue}</h2>}
          {content.address && <p dir="auto">{content.address}</p>}
          {map && <a className={styles.map} href={map} target="_blank" rel="noreferrer">
            <MapPin size={16} aria-hidden="true" /> Get directions
          </a>}
          {content.story && <section>
            <span className={styles.rule} aria-hidden="true">✦</span>
            <h2>Our story</h2>
            <p dir="auto">{content.story}</p>
          </section>}
          {photos.length > 0 && <div className={styles.gallery}>
            {photos.map((photo, i) => <img key={photo} src={photo} loading="lazy"
              referrerPolicy="no-referrer" alt={`${names} — photo ${i + 1}`} />)}
          </div>}
          <section>
            <span className={styles.rule} aria-hidden="true">✦</span>
            <h2>Kindly reply</h2>
            {demo || preview ? (
              <button className={styles.action} type="button" onClick={() => setHint(true)}>
                <MessageCircle size={17} aria-hidden="true" /> Try RSVP
              </button>
            ) : rsvp ? (
              <a className={styles.action} href={rsvp} target="_blank" rel="noreferrer">
                <MessageCircle size={17} aria-hidden="true" /> RSVP on WhatsApp
              </a>
            ) : <p>RSVP details will be shared by the couple.</p>}
            {hint && <p role="status">The live invitation opens WhatsApp. This preview does not send a message.</p>}
          </section>
          <button type="button" className={styles.replay} onClick={replay}>
            <RotateCcw size={15} aria-hidden="true" /> View envelope again
          </button>
        </article>
      )}
    </main>
  );
}
