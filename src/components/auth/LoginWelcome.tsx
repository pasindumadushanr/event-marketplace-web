import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, type ReactNode } from "react";
import { GoogleAuthButton } from "./google-auth-button";
import { LanguageSwitch, useLanguage } from "@/lib/language";
import styles from "./LoginWelcome.module.css";

function WelcomeVideo() {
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
      className={styles.couple}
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

type WelcomeProps = {
  vendor?: boolean;
  busy: boolean;
  children: ReactNode;
};

function WelcomeFrame({ language, children }: { language?: string; children: ReactNode }) {
  return (
    <main className={styles.page} lang={language}>
      <div className={styles.scene}>
        <Link href="/" aria-label="Nakathata.lk home" className={styles.logo}>
          <Image src="/images/brand/nakathata-gold-horizontal.svg" alt="Nakathata.lk" width={244} height={45} priority />
        </Link>
        <div className={styles.arch}>
          <p lang="si" className={styles.hello}>ආයුබෝවන්!</p>
          <WelcomeVideo />
        </div>
      </div>
      <section className={styles.panel}>
        <div className={styles.content}>{children}</div>
      </section>
    </main>
  );
}

export function RegisterWelcome({ vendor = false, busy, children }: WelcomeProps) {
  const { language, t } = useLanguage();
  return (
    <WelcomeFrame language={language}>
      <div className={styles.registration}>
        <LanguageSwitch disabled={busy} />
        <header>
          <h1>{t(vendor ? "Create Vendor Account" : "Create an account")}</h1>
          <p>{t(vendor ? "Enter your details to start accepting premium bookings today." : "Enter your information to get started.")}</p>
        </header>
        <GoogleAuthButton mode="register" intent={vendor ? "vendor" : "customer"} disabled={busy} />
        <div className={styles.divider}>{t("Or continue with")}</div>
        {children}
        <p className={styles.signup}>
          {t("Already have an account?")}{" "}
          <Link href={vendor ? "/vendor/login" : "/login"}>{t("Sign in")}</Link>
        </p>
      </div>
    </WelcomeFrame>
  );
}

export function LoginWelcome({ vendor = false, busy, children }: WelcomeProps) {
  return (
    <WelcomeFrame>
          <header>
            <span>{vendor ? "Vendor workspace" : "Customer account"}</span>
            <h1>{vendor ? "Vendor Sign In" : "Welcome back"}</h1>
            <p>{vendor ? "Sign in to manage your business and bookings." : "Sign in to continue planning your wedding."}</p>
          </header>
          {vendor ? <GoogleAuthButton mode="login" intent="vendor" disabled={busy} /> : <GoogleAuthButton mode="login" disabled={busy} />}
          <div className={styles.divider}>or sign in with email</div>
          {children}
          <p className={styles.signup}>
            Don&apos;t have an account?{" "}
            <Link href={vendor ? "/vendor/register" : "/register"}>{vendor ? "Register here" : "Sign up"}</Link>
          </p>
    </WelcomeFrame>
  );
}
