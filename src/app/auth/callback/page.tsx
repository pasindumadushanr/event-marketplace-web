"use client";

import { useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { useSignInGreeting } from "@/components/auth/SignInGreeting";
import { toast } from "sonner";

import { Suspense } from "react";

function AuthCallbackContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login } = useAuth();
  const greet = useSignInGreeting();
  const handled = useRef(false);

  useEffect(() => {
    if (handled.current) return;
    handled.current = true;
    const fragment = new URLSearchParams(window.location.hash.slice(1));
    const accessToken =
      fragment.get("accessToken") || searchParams.get("accessToken");
    const refreshToken =
      fragment.get("refreshToken") || searchParams.get("refreshToken");
    window.history.replaceState(null, "", window.location.pathname);

    if (accessToken && refreshToken) {
      try {
        const base64Url = accessToken.split(".")[1];
        let base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
        // Pad the base64 string
        while (base64.length % 4) {
          base64 += "=";
        }
        const payload = JSON.parse(atob(base64));
        const user = {
          id: payload.sub,
          email: payload.email,
          roleId: payload.roleId || "",
          roleName: payload.role, // Essential for routing!
          firstName: payload.firstName || "",
          lastName: payload.lastName || "",
        };

        login(accessToken, refreshToken, user);
        greet();
      } catch (e) {
        console.error("Failed to parse token payload", e);
        toast.error("Authentication failed");
        router.push("/login");
      }
    } else {
      toast.error("Authentication failed");
      router.push("/login");
    }
  }, [router, searchParams, login, greet]);

  return null;
}

export default function AuthCallbackPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-50">
      <div className="flex flex-col items-center space-y-4">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-zinc-900"></div>
        <p className="text-zinc-600 font-medium">Authenticating...</p>
        <Suspense fallback={null}>
          <AuthCallbackContent />
        </Suspense>
      </div>
    </div>
  );
}
