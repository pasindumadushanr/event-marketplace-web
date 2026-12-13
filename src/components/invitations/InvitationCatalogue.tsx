"use client";
/* eslint-disable @next/next/no-img-element */
import { useEffect, useState } from "react";
import Link from "next/link";
import { Navbar } from "@/components/home/Navbar";
import { Footer } from "@/components/home/Footer";
import { RosePetals } from "@/components/home/RosePetals";
import { whatsappUrl } from "@/lib/whatsapp";
import { birthdayTemplates, invitationTemplates, isClassicWedding } from "@/lib/invitation-templates";
import { ArrowUpRight, MessageCircle, Sparkle } from "lucide-react";
import styles from "./InvitationCatalogue.module.css";

const featured = ["W10", "W01", "W02", "W08"];
const rank = (id: string) => featured.includes(id) ? featured.indexOf(id) : featured.length;
const designs = [...invitationTemplates].sort((a,b) => rank(a.id) - rank(b.id));
const filters = ["All designs", "English", "Sinhala", "Classic"] as const;

function followGold(event: React.PointerEvent<HTMLElement>) {
  if (event.pointerType === "touch" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const card = event.currentTarget;
  const rect = card.getBoundingClientRect();
  const x = event.clientX - rect.left - rect.width / 2;
  const y = event.clientY - rect.top - rect.height / 2;
  if (Math.hypot(x, y) > 12) card.style.setProperty("--glint", Math.atan2(x, -y) + "rad");
}

function WeddingOrnament({ envelope = false }: { envelope?: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 150 110" className={styles.ornament}
      fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <g className={styles.charm}>
        {envelope ? <g transform="rotate(10 75 54)">
          <rect x="41" y="33" width="68" height="44" rx="4" fill="#fffaf0" />
          <path d="M42 35 75 60 108 35M43 75 66 54M107 75 84 54" />
          <circle cx="75" cy="57" r="9" fill="currentColor" />
          <path fill="#fff7e6" stroke="none" d="M75 62 71 58C67 54 73 51 75 55 77 51 83 54 79 58Z" />
        </g> : <g transform="rotate(-12 75 55)">
          <circle cx="62" cy="54" r="21" strokeWidth="4" />
          <circle cx="89" cy="60" r="21" strokeWidth="4" />
          <path d="M52 24 57 18H67L72 24 62 34ZM52 24H72M57 18 62 34 67 18" fill="#fffaf0" />
          <path stroke="#ffe4a3" d="M43 46Q39 59 49 70M71 50Q65 63 75 75M104 74Q113 65 108 52" />
        </g>}
      </g>
      {[false,true].map(flip => <g key={String(flip)} transform={flip ? "translate(150 0) scale(-1 1)" : undefined}>
        <path d="M70 98Q24 91 19 48" />
        <path fill="#e0bf80" strokeWidth=".8" d="M21 59Q9 52 16 39Q24 48 21 59ZM27 72Q8 68 7 58Q19 58 27 72ZM30 76Q24 61 32 54Q37 66 30 76ZM43 88Q27 90 19 79Q33 78 43 88ZM53 93Q42 88 41 77Q53 81 53 93Z" />
        <path className={styles.star} fill="currentColor" stroke="none" d="M30 14Q31 25 40 26Q31 27 30 38Q29 27 20 26Q29 25 30 14Z" />
      </g>)}
    </svg>
  );
}

export function InvitationCatalogue() {
  const [filter, setFilter] = useState<typeof filters[number]>("All designs");
  const [phone, setPhone] = useState("");
  useEffect(() => {
    const abort = new AbortController();
    fetch(
      `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001"}/public/invitations/catalogue`,
      { signal: abort.signal, cache: "no-store" },
    )
      .then((r) => (r.ok ? r.json() : null))
      .then((v) => setPhone(v?.orderPhone || ""))
      .catch(() => {});
    return () => abort.abort();
  }, []);
  const visible = designs.filter(t => filter === "All designs" ||
    (filter === "Classic" ? isClassicWedding(t.id) : t.sinhala === (filter === "Sinhala")));
  return (
    <div className={styles.page}>
      <Navbar solid simple />
      <main className={styles.wrap}>
        <header className={styles.intro}>
          <WeddingOrnament />
          <WeddingOrnament envelope />
          <span><Sparkle size={13} fill="currentColor" /> Digital stationery <Sparkle size={13} fill="currentColor" /></span>
          <h1>Wedding <em>invitations</em></h1>
          <p>Pick a design and send us your details. We’ll personalise it for you to approve and share.</p>
        </header>
        <div className={styles.bar}>
          <div role="group" aria-label="Filter wedding invitations">
            {filters.map(label => <button key={label} aria-pressed={filter === label} onClick={() => setFilter(label)}>{label}</button>)}
          </div>
          <span aria-live="polite">{visible.length} {visible.length === 1 ? "design" : "designs"}</span>
        </div>
        <div className={styles.grid}>
          {visible.map(t => {
            const price = "LKR " + t.price.toLocaleString("en-LK");
            const order = whatsappUrl(phone, `Hi! I would like ${t.id} — ${t.name}, ${price}. Please help me personalise my wedding invitation.`);
            return <article key={t.id} onPointerMove={followGold}>
              <Link href={t.demo} prefetch={false} className={styles.art} aria-label={`Preview ${t.name}`}>
                <img src={t.image} alt="" className={isClassicWedding(t.id) ? styles.contain : undefined} />
                <span>{t.id}</span>
              </Link>
              <div className={styles.body}>
                <small>{t.sinhala ? "Sinhala" : "English"} · {isClassicWedding(t.id) ? "Classic" : "Digital"}</small>
                <h2 lang={t.id === "W02" ? "si" : "en"}>{t.name}</h2>
                <strong>{price}</strong>
                <details><summary>Design details</summary><p>{t.description}</p></details>
                <div className={styles.actions}>
                  <Link prefetch={false} href={t.demo}>View demo <ArrowUpRight size={15}/></Link>
                  <a href={order || "/contact"} target={order ? "_blank" : undefined} rel="noopener noreferrer" aria-label={order ? "Choose on WhatsApp: " + t.name : "Contact us to order " + t.name}><MessageCircle size={15}/> Order</a>
                </div>
              </div>
            </article>;
          })}
        </div>
        <p className={styles.note}>No account needed. Confirm delivery time, revisions and hosting period with us before ordering.</p>
        <RosePetals wedding />
        <section aria-labelledby="birthday-cards">
          <h2 id="birthday-cards">Birthday wishes</h2>
          <div className={styles.birthdays}>
            {birthdayTemplates.map(t => <article key={t.id} onPointerMove={followGold}>
              <Link href={t.demo} aria-label={"Preview " + t.name}><img src={t.image} alt="" /></Link>
              <div><small>Birthday wishes · {t.id}</small><h3>{t.name}</h3>
                <Link href={t.demo}>Try the birthday demo ↗</Link>
                <Link href="/contact">Ask about a birthday card</Link>
              </div>
            </article>)}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
