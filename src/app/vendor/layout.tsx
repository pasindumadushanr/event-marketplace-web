"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import api from "@/lib/api";
import {
  LayoutDashboard,
  Building2,
  CalendarDays,
  CalendarRange,
  Bell,
  Settings,
  LogOut,
  Menu,
  X,
  ListChecks,
  Headphones,
  MessageCircle,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { useLanguage } from "@/lib/language";
import { BusinessProfileProvider } from "@/contexts/BusinessProfileContext";
import { VendorTrialNotice } from "@/components/vendor/VendorTrialNotice";
import { ProfileCompletionNotice } from "@/components/vendor/ProfileCompletionNotice";
import "./vendor.css";

const navConfig = [
  { href: "/vendor", label: "My Business Page", icon: Building2 },
  { href: "/vendor/bookings", label: "Bookings", icon: CalendarDays },
  { href: "/vendor/messages", label: "Messages", icon: MessageCircle },
  { href: "/vendor/business", label: "Setup checklist", icon: ListChecks },
  {
    href: "/vendor/dashboard",
    label: "Dashboard & tools",
    icon: LayoutDashboard,
  },
  { href: "/vendor/calendar", label: "Availability", icon: CalendarRange },
  { href: "/vendor/account", label: "Account & Help", icon: Settings },
];

const allowedRoutes = [
  "/vendor",
  "/vendor/onboarding",
  "/vendor/documents",
  "/vendor/settings",
  "/vendor/notifications",
  "/vendor/support",
  "/vendor/account",
];

export default function VendorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const { t } = useLanguage();
  const router = useRouter();
  const { user, logout, isAuthenticated, isLoading: authLoading } = useAuth();
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Routes that should NOT show the dashboard sidebar (just auth stuff now)
  const hideSidebar = [
    "/vendor/register",
    "/vendor/login",
    "/vendor/verify-email",
  ].includes(pathname);

  const [vendorStatus, setVendorStatus] = useState<string | null>(null);
  const hasWorkspace = (status: string | null) =>
    !!status && ["PENDING", "UNDER_REVIEW", "NEEDS_INFO", "REJECTED", "APPROVED"].includes(status);

  useEffect(() => {
    // These public pages render without waiting for workspace authorization.
    if (pathname === "/vendor/register" || pathname === "/vendor/login") {
      return;
    }

    if (!authLoading && !isAuthenticated) {
      router.push("/vendor/login");
      return;
    }
    if (authLoading || !isAuthenticated) return;

    const verifyVendorApproval = async () => {
      try {
        const { data } = await api.get("/vendor/business/onboarding/status");

        // Handle Email Verification Logic
        if (!data.emailVerified) {
          if (pathname !== "/vendor/verify-email") {
            router.push("/vendor/verify-email");
          } else {
            setIsAuthorized(true); // Allow them to stay on verify-email
          }
          return;
        } else if (pathname === "/vendor/verify-email") {
          // If already verified but on the verify page, push to dashboard
          router.push("/vendor");
          return;
        }

        setVendorStatus(data.vendorStatus);
        setIsAuthorized(true);

        if (!hasWorkspace(data.vendorStatus)) {
          // Check if pathname starts with any of the allowed routes, or exactly matches
          const isAllowed = allowedRoutes.some(
            (route) =>
              pathname === route ||
              (route !== "/vendor" && pathname.startsWith(route + "/")),
          );

          if (!isAllowed) {
            router.push("/vendor");
          }
        }
      } catch (error) {
        setIsAuthorized(true);
        const isAllowed = allowedRoutes.some(
          (route) =>
            pathname === route ||
            (route !== "/vendor" && pathname.startsWith(route + "/")),
        );
        if (!isAllowed) {
          router.push("/vendor");
        }
      } finally {
        setIsLoading(false);
      }
    };
    verifyVendorApproval();
  }, [pathname, router, isAuthenticated, authLoading]);

  if (isLoading || !isAuthorized) {
    if (hideSidebar) return <>{children}</>;
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading...
      </div>
    );
  }

  // If we are on a page that hides the sidebar, just render children
  if (hideSidebar) {
    return <>{children}</>;
  }

  const renderNavLinks = () => {
    // If not approved, filter out links that require approval
    const filteredNavConfig = navConfig.filter((item) => {
      if (hasWorkspace(vendorStatus)) return true;
      return allowedRoutes.includes(item.href);
    });

    return (
      <nav
        aria-label="Vendor navigation"
        className="flex-1 space-y-2 px-4 py-4"
      >
        <p className="vendor-nav-caption">MANAGE</p>
        {filteredNavConfig.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== "/vendor" && pathname.startsWith(item.href + "/")) ||
            (item.href === "/vendor" && pathname === "/vendor/preview") ||
            (item.href === "/vendor/business" &&
              [
                "/vendor/gallery",
                "/vendor/packages",
                "/vendor/reviews",
              ].includes(pathname)) ||
            (item.href === "/vendor/account" &&
              [
                "/vendor/settings",
                "/vendor/support",
                "/vendor/documents",
                "/vendor/subscription",
              ].includes(pathname));
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              onClick={() => setIsMobileMenuOpen(false)}
              className={`vendor-nav-link flex items-center gap-3 rounded-xl px-4 py-3 transition-all ${
                isActive
                  ? "vendor-nav-active"
                  : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <item.icon className="h-5 w-5" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    );
  };

  return (
    <div className="vendor-workspace flex h-dvh">
      {/* Mobile Menu Button */}
      <div className="lg:hidden fixed top-4 left-4 z-50">
        <button
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          aria-label={isMobileMenuOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={isMobileMenuOpen}
          className="p-2 rounded-xl bg-white text-slate-800 border border-slate-200 shadow-sm"
        >
          {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      <aside
        className={`vendor-sidebar fixed inset-y-0 left-0 z-40 w-64 shrink-0 transform transition-transform duration-300 ease-in-out lg:static lg:translate-x-0 ${
          isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-full flex-col">
          {/* Logo / Header */}
          <div className="vendor-logo">
            <Link href="/" aria-label="Nakathata.lk home" onClick={() => setIsMobileMenuOpen(false)}>
              <Image src="/images/brand/nakathata-gold-horizontal.svg" alt="Nakathata.lk" width={195} height={36} />
            </Link>
          </div>

          {/* Navigation */}
          <div className="flex-1 overflow-y-auto py-2 custom-scrollbar">
            {renderNavLinks()}
          </div>
          <div className="vendor-sidebar-help mx-4 mb-4 rounded-2xl p-4">
            <p className="flex items-center gap-2 text-sm font-semibold">
              <Headphones size={17} /> Need a hand?
            </p>
            <Link
              href="/vendor/support"
              onClick={() => setIsMobileMenuOpen(false)}
              className="mt-2 inline-block text-xs font-semibold underline underline-offset-4"
            >
              Talk to our team ↗
            </Link>
          </div>

          {/* User Footer */}
          <div className="vendor-identity border-t p-4">
            <div className="flex items-center gap-3 mb-4 px-2">
              <div className="vendor-avatar h-10 w-10 shrink-0 rounded-full flex items-center justify-center font-bold">
                {user?.firstName?.charAt(0) || "V"}
              </div>
              <div className="flex min-w-0 flex-col">
                <span className="truncate text-sm font-semibold">
                  {user?.firstName} {user?.lastName}
                </span>
                <span className="text-xs text-slate-500">Vendor Account</span>
              </div>
            </div>
            <button
              onClick={logout}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-xs text-slate-500 transition-all hover:bg-slate-50 hover:text-slate-900"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 overflow-y-auto">
        {/* Top Header */}
        <header className="vendor-topbar flex min-h-20 items-center justify-between gap-2 px-3 pl-16 sm:gap-4 sm:px-5 sm:pl-20 lg:px-9">
          <div className="min-w-0 py-3">
            <p className="text-[10px] uppercase tracking-[0.18em] text-slate-500">
              Vendor workspace
            </p>
            <p className="mt-1 text-xs sm:text-sm font-semibold leading-5 text-slate-800 break-words">
              {(pathname === "/vendor/preview"
                ? "My Business Page"
                : navConfig.find((item) => pathname === item.href)?.label) ||
                "Business management"}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2 sm:gap-4">
            <Link
              href="/vendor/notifications"
              aria-label="View notifications"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 hover:text-slate-900"
            >
              <Bell className="h-5 w-5" />
            </Link>
            <Link
              href="/vendor/settings"
              aria-label="Account settings"
              className="vendor-avatar flex h-11 w-11 items-center justify-center rounded-full text-sm font-semibold"
            >
              {user?.firstName?.charAt(0) || "V"}
            </Link>
          </div>
        </header>

        {/* Page Content */}
        <div className="vendor-page-content p-4 sm:p-6 lg:p-9 max-w-[1440px] mx-auto">
          <BusinessProfileProvider>
            {vendorStatus && ["PENDING", "UNDER_REVIEW", "REJECTED", "NEEDS_INFO"].includes(vendorStatus) &&
              !["/vendor", "/vendor/preview", "/vendor/onboarding"].includes(pathname) && (
              <Link href="/vendor#profile-publication" className="mb-4 flex min-h-12 items-center justify-between gap-3 rounded-xl border border-[#ecd5ae] bg-[#fff8eb] px-4 py-3 text-sm font-semibold text-[#803d52]">
                <ListChecks size={20} aria-hidden="true" className="shrink-0" />
                <span className="flex-1">{t(vendorStatus === "UNDER_REVIEW" ? "Check approval status" : "Go to approval")}</span>
                <span aria-hidden="true">→</span>
              </Link>
            )}
            {user?.roleName === "VENDOR" &&
              ["/vendor/dashboard", "/vendor/account"].includes(pathname) && (
                <>
                  <VendorTrialNotice key={user.id} />
                  <ProfileCompletionNotice />
                </>
              )}
            {children}
          </BusinessProfileProvider>
        </div>
      </main>

      {/* Mobile Overlay */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}
    </div>
  );
}
