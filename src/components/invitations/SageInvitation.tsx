"use client";

/* eslint-disable @next/next/no-img-element */
import { ArrowDown, ArrowUpRight, Flame, MapPin, Utensils, Wine } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import type { InvitationContent } from "@/lib/invitations";
import { whatsappUrl } from "@/lib/whatsapp";
import styles from "./SageInvitation.module.css";

const dateFormat = new Intl.DateTimeFormat("en-LK", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Colombo" });

function formattedTime(value?: string) {
  if (!value || !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value)) return "";
  const [hour, minute] = value.split(":");
  return `${Number(hour) % 12 || 12}:${minute} ${Number(hour) < 12 ? "AM" : "PM"}`;
}

function directions(value: string) {
  try {
    const url = new URL(value);
    if (url.protocol === "https:" && !url.username && !url.password &&
      ["maps.google.com", "www.google.com", "google.com", "maps.app.goo.gl", "goo.gl"].includes(url.hostname)) return url.href;
  } catch { /* A draft can have an incomplete map link. */ }
  return null;
}

function initials(name: string) {
  return Array.from(name.trim())[0]?.toUpperCase() || "·";
}

export function SageInvitation({ content, preview = false, demo = false }: { content: InvitationContent; preview?: boolean; demo?: boolean }) {
  const letter = useRef<HTMLElement>(null);
  const film = useRef<HTMLVideoElement>(null);
  const [scene, setScene] = useState(0);
  const [paused, setPaused] = useState(true);
  useEffect(() => {
    const video = film.current;
    if (video && !matchMedia("(prefers-reduced-motion: reduce)").matches)
      video.play().catch(() => setPaused(true));
    return () => video?.pause();
  }, []);
  const [demoRsvp, setDemoRsvp] = useState(false);
  const date = new Date(content.weddingAt);
  const validDate = Number.isFinite(date.getTime());
  const ceremony = validDate ? new Intl.DateTimeFormat("en-LK", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Colombo", hour12: true }).format(date) : "";
  const events = [
    { time: ceremony, label: content.ceremonyLabel || "Wedding ceremony", Icon: Flame },
    { time: formattedTime(content.receptionAt), label: "Reception", Icon: Wine },
    { time: formattedTime(content.dinnerAt), label: "Dinner", Icon: Utensils },
  ].filter(({ time }) => time);
  const map = directions(content.mapUrl);
  const first = content.partnerOne || "First partner";
  const second = content.partnerTwo || "Second partner";
  const names = `${first} & ${second}`;
  const rsvp = whatsappUrl(content.rsvpPhone, `Hi ${names}! I’m replying to your wedding invitation.\n\nGuest name: \nAttending: Yes / No\nNumber of guests: `);
  const photos = [...new Set([content.couplePhoto, ...content.gallery].filter(Boolean))];

  return (
    <main className={styles.page} data-wedding-theme="W11">
      <div className={styles.shell}>
        <section className={styles.cover} data-scene={scene}>
          <video ref={film} muted playsInline preload="metadata" aria-hidden="true"
            src="/invitation-assets/w11/sage.mp4" poster="/invitation-assets/w11/cover.webp"
            onPlay={() => setPaused(false)} onPause={() => setPaused(true)}
            onTimeUpdate={({currentTarget: {currentTime: t}}) =>
              setScene(t < 6.56 ? 0 : t < 12.12 ? 1 : t < 18.96 ? 2 : 3)} />
          <button className={styles.play} onClick={() => {
            const video = film.current;
            if (!video) return;
            if (video.paused) video.play().catch(() => setPaused(true));
            else video.pause();
          }}>{paused ? "Play invitation" : "Pause"}</button>
          <h1 className="sr-only">{names}</h1>
          <div key={scene} className={styles.caption}>
            {scene === 0 && <>
              <div aria-hidden="true" className={styles.initials}>{initials(first)}<i>&</i>{initials(second)}</div>
              <p>{names}</p>
            </>}
            {scene === 1 && <>
              <p>The wedding of</p>
              <h2>{first}<i>&</i>{second}</h2>
              {validDate && <time>{dateFormat.format(date)}</time>}
            </>}
            {scene === 2 && <>
              <h2>Wedding</h2><p>Programme</p>
              {events.map(({time,label},index) => <div key={index}><strong>{time}</strong><br/>{label}</div>)}
            </>}
            {scene === 3 && <>
              <p>Save the date</p>
              <h2>{validDate ? dateFormat.format(date) : names}</h2>
              <span>{content.venue}</span>
            </>}
          </div>
          <button className={styles.button} onClick={() => {
            film.current?.pause();
            letter.current?.focus({preventScroll:true});
            letter.current?.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth"});
          }}>Open invitation <ArrowDown size={16}/></button>
        </section>
        <section ref={letter} tabIndex={-1} className={styles.letter}>
          <div className={styles.panel}>
            <p className={styles.kicker}>You’re invited</p>
            <h2>{first}<i>&</i>{second}</h2>
            <p>{content.welcome}</p>
            {validDate && <time dateTime={content.weddingAt}>{dateFormat.format(date)}<br />{ceremony}</time>}
            <strong>{content.venue}</strong>
            <p>{content.address}</p>
            {map && <a className={styles.button} href={map} target="_blank" rel="noreferrer"><MapPin size={15}/> Get directions</a>}
          </div>
        </section>
        <section className={styles.program}>
          <div className={styles.panel}>
            <h2>Wedding</h2><p className={styles.kicker}>Programme</p>
            <ol>{events.map(({time,label,Icon}) => <li key={label+time}><Icon size={19}/><strong>{time}</strong>{label}</li>)}</ol>
            {content.dressCode && <p><strong>Dress code</strong>{content.dressCode}</p>}
          </div>
        </section>
        {(content.story || photos.length > 0) && <section className={styles.story}>
          <h2>Our Story</h2><p>{content.story}</p>
          {photos.map((src,index) => <img key={src} src={src} alt={names+" · "+(index+1)} loading="lazy" />)}
        </section>}
        <section className={styles.arch}>
          <div className={styles.panel}>
            <p className={styles.kicker}>Save the date</p>
            {validDate && <h2>{dateFormat.format(date)}</h2>}
            <p>We’d love to celebrate with you.</p>
          {demo || preview ? (
            <button className={styles.button} type="button" onClick={() => setDemoRsvp(true)}>Send RSVP <ArrowUpRight size={15} aria-hidden="true" /></button>
          ) : rsvp ? (
            <a className={styles.button} href={rsvp} target="_blank" rel="noreferrer">RSVP on WhatsApp <ArrowUpRight size={15} aria-hidden="true" /></a>
          ) : <p>RSVP details will be shared by the couple.</p>}
          {demoRsvp && <p role="status" className={styles.notice}>On the published invitation, this opens WhatsApp with a ready-to-edit reply. This preview doesn’t send a message.</p>}
          </div>
        </section>

      </div>
    </main>
  );
}
