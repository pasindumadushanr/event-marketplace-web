"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  FileText,
  Sparkles,
  LayoutDashboard,
  CalendarDays,
  CalendarRange,
  MessageCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useBusinessProfile } from "@/contexts/BusinessProfileContext";
import api from "@/lib/api";
import { VendorDashboardV1 } from "@/components/vendor/VendorDashboardV1";
import { VendorDashboardV3 } from "@/components/vendor/VendorDashboardV3";
import { VisualBusinessEditor } from "@/components/vendor/VisualBusinessEditor";
import { useLanguage } from "@/lib/language";

export function VendorWorkspaceHome({
  showDashboard = false,
}: {
  showDashboard?: boolean;
}) {
  const {
    business,
    isLoading: businessLoading,
    updateBusinessLocally,
    refreshBusiness,
  } = useBusinessProfile();
  const [isTogglingStatus, setIsTogglingStatus] = useState(false);
  const { t } = useLanguage();

  const [status, setStatus] = useState<string | null>(null);
  const [isLoadingStatus, setIsLoadingStatus] = useState(true);
  const [refreshAttempt, setRefreshAttempt] = useState(0);

  // Retain saved full-dashboard preferences; legacy V2 falls back to easy setup.
  const [viewMode, setViewMode] = useState<"v3" | "v1">(() => {
    if (typeof window !== "undefined") {
      try {
        const savedMode = localStorage.getItem(
          "nakathata_vendor_dashboard_mode",
        );
        if (savedMode === "v1" || savedMode === "v3") return savedMode;
      } catch {
        /* localStorage unavailable */
      }
    }
    return "v3";
  });

  const handleModeChange = (mode: "v3" | "v1") => {
    setViewMode(mode);
    try {
      localStorage.setItem("nakathata_vendor_dashboard_mode", mode);
    } catch {
      /* ignore */
    }
  };

  useEffect(() => {
    let active = true;
    api
      .get("/vendor/business/onboarding/status")
      .then(({ data }) => {
        if (!active) return;
        setStatus(data.vendorStatus);
      })
      .catch((err) => {
        console.error(err);
      })
      .finally(() => {
        if (active) setIsLoadingStatus(false);
      });

    return () => {
      active = false;
    };
  }, [refreshAttempt]);

  if (businessLoading || isLoadingStatus) {
    return (
      <div className="space-y-8 animate-pulse">
        <div className="h-12 w-64 bg-slate-200 rounded-lg"></div>
        <div className="h-96 bg-slate-200 rounded-3xl"></div>
      </div>
    );
  }

  // --- NOT STARTED STATE ---
  if (status === "NOT_STARTED") {
    return (
      <div className="vendor-welcome flex flex-col items-center justify-center px-4 py-16 text-center">
        <div className="w-16 h-16 bg-white text-[#803d52] rounded-full flex items-center justify-center mb-6">
          <FileText className="h-12 w-12" />
        </div>
        <h2 className="text-3xl font-bold mb-4">
          Welcome to Nakathata.lk!
        </h2>
        <p className="text-slate-500 mb-8 max-w-lg">
          Tell us about your business and the services you offer. You can
          review your page before sharing it with customers.
        </p>
        <Link href="/vendor/onboarding" className="vendor-primary">
          {t("Start business profile")}
        </Link>
      </div>
    );
  }

  if (status === "SUSPENDED")
    return <p role="alert">Your workspace is suspended. Contact support for help.</p>;

  if (!business || !status)
    return (
      <div role="alert" className="rounded-2xl border bg-white p-6 space-y-4">
        <h2 className="text-lg font-semibold text-slate-900">
          {status === "APPROVED"
            ? "We couldn’t load your business profile"
            : "We couldn’t check your business status"}
        </h2>
        <p className="text-sm text-slate-600">
          Your saved details haven’t been changed. Try loading them again. If
          the problem continues, contact our team for help.
        </p>
        <div className="flex flex-wrap items-center gap-4">
          <Button
            onClick={() => {
              setIsLoadingStatus(true);
              setRefreshAttempt((a) => a + 1);
              void refreshBusiness();
            }}
          >
            Try again
          </Button>
          <Link className="text-sm underline" href="/vendor/support">
            Contact support
          </Link>
        </div>
      </div>
    );

  if (!showDashboard) return <VisualBusinessEditor />;

  return (
    <div className="vendor-desk space-y-5">
      {/* Both views edit the same business. V2 is retained in source only. */}
      <div className="vendor-controls">
        <nav aria-label="Quick actions">
          <Link href="/vendor/bookings"><CalendarDays />Bookings</Link>
          <Link href="/vendor/messages"><MessageCircle />Messages</Link>
          <Link href="/vendor/calendar"><CalendarRange />Availability</Link>
        </nav>
        <div className="vendor-modes" role="group" aria-label="Dashboard view">
          <button
            type="button"
            aria-pressed={viewMode === "v3"}
            onClick={() => handleModeChange("v3")}
          >
            <Sparkles />
            Easy setup
          </button>
          <button
            type="button"
            onClick={() => handleModeChange("v1")}
            aria-pressed={viewMode === "v1"}
          >
            <LayoutDashboard />
            Full dashboard
          </button>
        </div>
      </div>

      {/* RENDER SELECTED VIEW */}
      {viewMode === "v3" ? (
        <VendorDashboardV3 />
      ) : (
        <VendorDashboardV1
          business={business}
          isTogglingStatus={isTogglingStatus}
          setIsTogglingStatus={setIsTogglingStatus}
          updateBusinessLocally={updateBusinessLocally}
        />
      )}
    </div>
  );
}
