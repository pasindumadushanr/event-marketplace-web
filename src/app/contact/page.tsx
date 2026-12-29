"use client";

import { useState } from "react";
import { Letter } from "./Letter";
import s from "./contact.module.css";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Navbar } from "@/components/home/Navbar";
import { Footer } from "@/components/home/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import {
  MapPin,
  Phone,
  Mail,
  Send,
  ExternalLink,
  ArrowUpRight,
  MessageCircle,
  Sparkles,
  CheckCircle2,
  LoaderCircle,
} from "lucide-react";
import api from "@/lib/api";
import { submissionError } from "@/lib/recaptcha";
import { usePlatformSettings } from "@/lib/platform-settings-context";
import { BUSINESS_CONTACT } from "@/lib/platform-settings";

const socialLinks = [
  {
    name: "Facebook",
    caption: "Join our community",
    color: "bg-[#1877F2]",
    icon: (
      <path
        d="M14 21v-8h2.7l.4-3H14V8c0-.9.3-1.5 1.6-1.5H17V3.8c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.5-4 4.1V10H8v3h2.6v8H14Z"
        fill="currentColor"
      />
    ),
  },
  {
    name: "Instagram",
    caption: "@nakathata.lk",
    color: "bg-gradient-to-tr from-amber-400 via-rose-500 to-purple-600",
    icon: (
      <>
        <rect
          x="3"
          y="3"
          width="18"
          height="18"
          rx="5"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        />
        <circle
          cx="12"
          cy="12"
          r="4"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        />
        <circle cx="17.5" cy="6.5" r="1.2" fill="currentColor" />
      </>
    ),
  },
  {
    name: "TikTok",
    caption: "@nakathata.lk",
    color: "bg-slate-950",
    icon: (
      <path
        d="M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 1 1-2.23-2.56V9.69a5.72 5.72 0 1 0 5.32 5.71V9.11a7.35 7.35 0 0 0 4.3 1.38V7.4a4.3 4.3 0 0 1-3.24-1.58Z"
        fill="currentColor"
      />
    ),
  },
  {
    name: "YouTube",
    caption: "Watch our latest",
    color: "bg-[#FF0000]",
    icon: (
      <>
        <rect x="2" y="5" width="20" height="14" rx="4" fill="currentColor" />
        <path d="m10 9 5 3-5 3V9Z" fill="#FF0000" />
      </>
    ),
  },
];

const contactSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
  phone: z.string().optional(),
  subject: z.string().min(5, "Subject must be at least 5 characters"),
  message: z.string().min(10, "Message must be at least 10 characters"),
});

type ContactFormValues = z.infer<typeof contactSchema>;

export default function ContactPage() {
  const { general, social } = usePlatformSettings();
  const visibleSocialLinks = socialLinks
    .map((item) => ({
      ...item,
      href: social[item.name.toLowerCase() as keyof typeof social],
    }))
    .filter((item) => item.href && /^https:\/\//i.test(item.href));
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSent, setIsSent] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
  });

  const onSubmit = async (data: ContactFormValues) => {
    setIsSubmitting(true);
    setIsSent(false);
    try {
      await api.post("/contact", data);
      toast.success("Your message has been sent successfully!");
      reset();
      setIsSent(true);
    } catch (error) {
      toast.error(
        submissionError(error, "Failed to send message. Please try again."),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={s.page}>
      <Navbar solid simple />
      <main className="wedding-typography">
        <header className={s.hero}>
          <div className={s.wrap}>
            <Letter />
            <div>
              <p className={s.kicker}><Sparkles size={16} /> Contact Nakathata.lk</p>
              <h1>Start with <em>a hello.</em></h1>
              <p>Planning your wedding, creating an invitation or listing your business? Our team is here to help.</p>
              <div className={s.actions}>
                <a href={BUSINESS_CONTACT.whatsapp} target="_blank" rel="noopener noreferrer"
                  aria-label="Chat with Nakathata on WhatsApp (opens in a new tab)">
                  <MessageCircle size={18} /> Chat on WhatsApp
                </a>
                <a href="#contact-form"><Mail size={17} /> Write to us</a>
              </div>
            </div>
          </div>
        </header>
        <div className={s.wrap}>
          <div className={s.panel}>
            <aside className={s.direct} aria-label="Contact details">
              <h2>Reach us directly</h2>
              <p>Choose the contact that fits your question.</p>
              <dl>
                <div>
                  <dt><Phone />Phone</dt>
                  <dd>{general.supportPhone ?
                    <a href={`tel:${general.supportPhone.replace(/[^+\d]/g, "")}`}>
                      {general.supportPhone.replace(/\D/g, "") === "94760762353"
                        ? BUSINESS_CONTACT.phone
                        : general.supportPhone}
                    </a> :
                    <Link href="#contact-form">Use our contact form</Link>}</dd>
                </div>
                <div>
                  <dt><Mail />General enquiries</dt>
                  <dd><a href={`mailto:${general.contactEmail}`}>{general.contactEmail}</a></dd>
                </div>
                <div>
                  <dt><MessageCircle />Customer support</dt>
                  <dd><a href={`mailto:${BUSINESS_CONTACT.supportEmail}`}>{BUSINESS_CONTACT.supportEmail}</a></dd>
                </div>
                <div>
                  <dt><MapPin />Service area</dt>
                  <dd>{general.contactAddress || "Sri Lanka"}</dd>
                </div>
              </dl>
              <Link href="/faq" className={s.faq}>Frequently asked questions <ArrowUpRight size={17} /></Link>
            </aside>
            <section id="contact-form" className={s.form}>
              <h2>Send us <em>a message</em></h2>
              <p>We’ll reply by email. Fields marked * are required.</p>
              <form
                onSubmit={handleSubmit(onSubmit)}
                noValidate
                className="space-y-4"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">
                      Full Name <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="name"
                      autoComplete="name"
                      placeholder="Your full name"
                      aria-invalid={!!errors.name}
                      aria-describedby={errors.name ? "name-error" : undefined}
                      {...register("name")}
                    />
                    {errors.name && (
                      <p id="name-error" className="text-sm text-red-600">
                        {errors.name.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email">
                      Email Address <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      autoComplete="email"
                      placeholder="you@example.com"
                      aria-invalid={!!errors.email}
                      aria-describedby={
                        errors.email ? "email-error" : undefined
                      }
                      {...register("email")}
                    />
                    {errors.email && (
                      <p id="email-error" className="text-sm text-red-600">
                        {errors.email.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number (Optional)</Label>
                    <Input
                      id="phone"
                      type="tel"
                      autoComplete="tel"
                      placeholder="+94 77 123 4567"
                      {...register("phone")}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="subject">
                      Subject <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="subject"
                      placeholder="What would you like help with?"
                      aria-invalid={!!errors.subject}
                      aria-describedby={
                        errors.subject ? "subject-error" : undefined
                      }
                      {...register("subject")}
                    />
                    {errors.subject && (
                      <p id="subject-error" className="text-sm text-red-600">
                        {errors.subject.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="message">
                    Message <span className="text-red-500">*</span>
                  </Label>
                  <Textarea
                    id="message"
                    placeholder="Tell us about your plans, your business, or how we can help…"
                    className="min-h-28 resize-y"
                    aria-invalid={!!errors.message}
                    aria-describedby={
                      errors.message ? "message-error" : undefined
                    }
                    {...register("message")}
                  />
                  {errors.message && (
                    <p id="message-error" className="text-sm text-red-600">
                      {errors.message.message}
                    </p>
                  )}
                </div>

                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className={s.send}
                >
                  {isSubmitting ? "Sending..." : "Send Message"}
                  {isSubmitting ? (
                    <LoaderCircle
                      className="h-4 w-4 animate-spin motion-reduce:animate-none"
                      aria-hidden="true"
                    />
                  ) : (
                    <Send className="h-4 w-4" aria-hidden="true" />
                  )}
                </Button>
                {isSent && (
                  <p
                    role="status"
                    className="flex items-start gap-2 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800"
                  >
                    <CheckCircle2
                      className="h-5 w-5 shrink-0"
                      aria-hidden="true"
                    />
                    Thanks for reaching out! Your message is with our team.
                  </p>
                )}
              </form>
            </section>
          </div>
          {visibleSocialLinks.length > 0 && (
            <section className={s.social} aria-labelledby="social-media-heading">
              <p className={s.kicker}>Follow Nakathata.lk</p>
              <h2 id="social-media-heading">Wedding ideas <em>&amp; stories</em></h2>
              <ul>
                {visibleSocialLinks.map(({ name, href, caption, icon, color }) => (
                  <li key={name}>
                    <a href={href} target="_blank" rel="noopener noreferrer"
                      aria-label={`Nakathata.lk on ${name} (opens in a new tab)`}>
                      <span className={color}><svg viewBox="0 0 24 24" width="21" height="21" aria-hidden="true">{icon}</svg></span>
                      <span>{name}<small>{caption}</small></span>
                      <ExternalLink size={15} />
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </main>
      <Footer gold />
    </div>
  );
}
