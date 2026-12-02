"use client";
import { Phone, Mail, Globe } from "lucide-react";
import { whatsappEnquiryUrl } from "@/lib/whatsapp";
import { publicContactUrl } from "@/lib/vendor-contact";
import { ShortlistButton } from "@/components/discovery/ShortlistButton";
import {
  WhatsAppIcon,
  FacebookIcon,
  InstagramIcon,
  TikTokIcon,
  YouTubeIcon,
} from "@/components/ui/social-icons";

interface BusinessContactProps {
  businessId?: string;
  embedded?: boolean;
  contact: {
    phone: string;
    email: string;
    whatsapp?: string;
    website?: string;
    facebook?: string;
    instagram?: string;
    youtube?: string;
    tiktok?: string;
  };
}
const socials = [
  { field: "facebook", label: "Facebook", Icon: FacebookIcon, iconTone: "text-[#0866ff]", tone: "border-blue-100 bg-blue-50 text-blue-800 hover:bg-blue-100" },
  { field: "instagram", label: "Instagram", Icon: InstagramIcon, iconTone: "text-[#c13584]", tone: "border-pink-100 bg-pink-50 text-pink-800 hover:bg-pink-100" },
  { field: "youtube", label: "YouTube", Icon: YouTubeIcon, iconTone: "text-[#e60000]", tone: "border-red-100 bg-red-50 text-red-800 hover:bg-red-100" },
  { field: "tiktok", label: "TikTok", Icon: TikTokIcon, iconTone: "text-slate-950", tone: "border-slate-200 bg-white text-slate-800 hover:bg-slate-100" },
] as const;

export function BusinessContact({ contact, businessId, embedded = false }: BusinessContactProps) {
  const whatsappHref = whatsappEnquiryUrl(contact.whatsapp);
  const website = publicContactUrl(contact.website);
  const hasDirectLinks = !!(contact.phone || contact.email || website);
  const socialLinks = socials.flatMap(({ field, ...social }) => {
    const href = publicContactUrl(contact[field], field);
    return href ? [{ ...social, href }] : [];
  });
  const mobileSocialColumns = ["", "max-sm:grid-cols-1", "max-sm:grid-cols-2", "max-sm:grid-cols-3", "max-sm:grid-cols-4"][socialLinks.length];
  const contactIconClass = `size-4 shrink-0 text-[#527060] ${embedded ? "max-sm:size-7 max-sm:rounded-lg max-sm:bg-[#f0f4ee] max-sm:p-1.5" : ""}`;
  const whatsappAction = whatsappHref ? (
    <a
      href={whatsappHref}
      aria-label="Contact vendor on WhatsApp (opens outside Nakathata.lk)"
      target="_blank"
      rel="noopener noreferrer"
      className={`flex min-w-0 flex-1 items-center justify-center gap-2 rounded-xl bg-[#087844] px-3 py-2.5 text-center font-semibold text-white transition-colors hover:bg-[#075d37] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-700 ${embedded ? "min-h-12 text-sm" : "mb-5 min-h-14"}`}
    >
      <WhatsAppIcon className="size-5 shrink-0" /> Chat on WhatsApp
    </a>
  ) : businessId ? (
    <p className="flex-1 text-sm text-slate-500">
      WhatsApp contact is not available for this vendor yet.
    </p>
  ) : null;
  const directLinks = hasDirectLinks && (
    <div className={embedded ? "grid" : "space-y-1"}>
      {contact.phone && (
        <a href={`tel:${contact.phone}`} className="flex min-h-11 min-w-0 items-center gap-2.5 rounded-md text-sm font-medium text-slate-700 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2">
          <Phone className={contactIconClass} aria-hidden="true" />
          <span className="min-w-0 [overflow-wrap:anywhere]">{contact.phone}</span>
        </a>
      )}
      {contact.email && (
        <a href={`mailto:${contact.email}`} className="flex min-h-11 min-w-0 items-center gap-2.5 rounded-md text-sm font-medium text-slate-700 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2">
          <Mail className={contactIconClass} aria-hidden="true" />
          <span className="min-w-0 [overflow-wrap:anywhere]">{contact.email}</span>
        </a>
      )}
      {website && (
        <a href={website} target="_blank" rel="noopener noreferrer" className="flex min-h-11 items-center gap-2.5 rounded-md text-sm font-medium text-slate-700 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2">
          <Globe className={contactIconClass} aria-hidden="true" /> Visit website
        </a>
      )}
    </div>
  );
  const socialButtons = socialLinks.length > 0 && (
    <div data-testid={embedded ? "vendor-social-links" : undefined} className={embedded ? `mt-2 flex flex-wrap gap-x-3 gap-y-0.5 max-sm:mt-3 max-sm:grid max-sm:gap-1 max-sm:rounded-xl max-sm:border max-sm:border-[#eee8de] max-sm:bg-[#faf8f4] max-sm:p-1 ${mobileSocialColumns}` : "mt-5 grid grid-cols-2 gap-3 border-t border-emerald-100 pt-5"}>
      {socialLinks.map(({ label, Icon, href, iconTone, tone }) => (
        <a
          key={label}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Visit vendor on ${label}`}
          className={`flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-lg py-2 font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 ${embedded ? "px-1 text-sm text-[#41574b] hover:bg-[#f7f5ef] hover:underline max-sm:min-h-12 max-sm:min-w-0 max-sm:flex-col max-sm:gap-1 max-sm:text-xs max-sm:leading-4" : `border px-2.5 text-xs ${tone}`}`}
        >
          <Icon className={`shrink-0 ${embedded ? `size-5 ${iconTone}` : "size-4"}`} />
          {label}
        </a>
      ))}
    </div>
  );
  if (embedded) {
    return (
      <section
        aria-label="Vendor contact and social media"
        className={`grid items-start gap-3 border-t border-[#ede7dc] pt-4 @min-[48rem]/profile:border-t-0 @min-[48rem]/profile:border-s @min-[48rem]/profile:pt-0 @min-[48rem]/profile:ps-5 ${hasDirectLinks ? "@min-[54rem]/profile:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] @min-[54rem]/profile:gap-5" : ""}`}
      >
        <h2 className="sr-only">Contact this vendor</h2>
        {(whatsappAction || businessId || socialButtons) && (
          <div className="min-w-0">
            {(whatsappAction || businessId) && (
              <div className="flex flex-wrap items-center gap-2 max-sm:[&>a]:shadow-[0_3px_8px_rgba(8,120,68,.16)]" data-testid="vendor-primary-actions">
                {whatsappAction}
                {businessId && <ShortlistButton businessId={businessId} inline />}
              </div>
            )}
            {socialButtons}
          </div>
        )}
        {hasDirectLinks && (
          <div className="min-w-0 border-[#ede7dc] pt-1 @min-[54rem]/profile:border-s @min-[54rem]/profile:ps-5" data-testid="vendor-direct-contact">
            <h3 className="border-b border-[#ede7dc] pb-2 text-base leading-6 font-semibold text-[#263f34] sm:text-lg @min-[54rem]/profile:border-b-0 @min-[54rem]/profile:pb-0">Contact details</h3>
            {directLinks}
          </div>
        )}
      </section>
    );
  }

  return (
    <section aria-label="Vendor contact and social media" className="rounded-3xl border border-emerald-100 bg-gradient-to-br from-white via-white to-emerald-50/60 p-5 shadow-sm sm:p-6">
      <h2 className="mb-2 text-xl font-bold tracking-tight text-[#244536]">Contact this vendor</h2>
      <p className="mb-5 text-sm text-slate-500">Connect directly to discuss your event.</p>
      {whatsappAction}
      {directLinks}
      {socialButtons}
      {businessId && <div className="mt-5 border-t border-emerald-100 pt-4"><ShortlistButton businessId={businessId} /></div>}
    </section>
  );
}
