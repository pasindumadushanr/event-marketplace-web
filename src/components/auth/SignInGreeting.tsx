"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import styles from "./SignInGreeting.module.css";

const GreetingContext = createContext<() => void>(() => {});
export const useSignInGreeting = () => useContext(GreetingContext);

export function SignInGreetingProvider({ children }: { children: ReactNode }) {
  const [pending, setPending] = useState(false);
  const greet = useCallback(() => setPending(true), []);
  const path = usePathname();
  const visible = pending && (/^\/account(\/|$)/.test(path) ||
    (/^\/vendor(\/|$)/.test(path) && path !== "/vendor/login" && path !== "/vendor/register"));

  useEffect(() => {
    if (!pending) return;
    // Wait for navigation before showing the greeting, but discard abandoned sign-ins.
    const dismiss = () => setPending(false);
    const timer = window.setTimeout(dismiss, visible ? 2600 : 15000);
    if (visible) {
      window.addEventListener("pointerdown", dismiss);
      window.addEventListener("keydown", dismiss);
    }
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("pointerdown", dismiss);
      window.removeEventListener("keydown", dismiss);
    };
  }, [pending, visible]);

  return (
    <GreetingContext.Provider value={greet}>
      {children}
      <div role="status" aria-atomic="true" className={visible ? styles.stage : undefined}>
        {visible && (
          <div className={styles.card}>
            <span lang="si">ආයුබෝවන්!</span>
            <p>Welcome to</p>
            <Image src="/images/brand/nakathata-gold-horizontal.svg" alt="Nakathata.lk" width={244} height={45} />
          </div>
        )}
      </div>
    </GreetingContext.Provider>
  );
}
