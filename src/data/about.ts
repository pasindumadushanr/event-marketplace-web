import {
  ShieldCheck,
  Star,
  CalendarCheck,
  Lock,
  Search,
  GitCompare,
  MousePointerClick,
  PartyPopper,
  HeartHandshake,
  Lightbulb,
  Users,
  Globe,
} from "lucide-react";

export const aboutData = {
  hero: {
    title: "About Nakathata.lk",
    description:
      "Nakathata.lk is an online wedding and event marketplace in Sri Lanka. Find local vendors, compare their work and explore digital invitations for your celebration.",
    primaryCTA: "Explore Vendors",
    primaryLink: "/search",
    secondaryCTA: "Become a Vendor",
    secondaryLink: "/vendor/register",
  },

  story: {
    title: "Planning a wedding in Sri Lanka",
    content:
      "Finding a venue is often just the start. You may still need a photographer who travels to your district, a caterer for your guest list or a florist who understands your style. We built Nakathata.lk so you can look through their work in one place, shortlist your favourites and ask each vendor about your date and budget.",
  },

  missionVision: {
    mission: {
      title: "Our Mission",
      description:
        "Help couples and families compare services and speak directly with the people who will be part of their celebration.",
    },
    vision: {
      title: "Our Vision",
      description:
        "Give independent wedding and event professionals across Sri Lanka a place to show their work and reach families beyond their local networks.",
    },
  },

  whyChooseUs: [
    {
      title: "Reviewed Applications",
      description:
        "Vendor applications are reviewed before publication. Approval is not a guarantee of identity, qualifications or service quality.",
      icon: ShieldCheck,
    },
    {
      title: "Clearly Labelled Reviews",
      description:
        "Read available customer feedback and check the review labels. Not every review is evidence of a completed booking.",
      icon: Star,
    },
    {
      title: "Direct Contact",
      description:
        "Find a service, then contact the vendor on WhatsApp to agree availability, pricing and booking terms.",
      icon: CalendarCheck,
    },
    {
      title: "Account Protection",
      description:
        "Account access controls and email verification help protect your page. Payments are arranged directly with vendors, not through the platform.",
      icon: Lock,
    },
  ],

  howItWorks: [
    {
      title: "Search",
      description:
        "Choose a service and location to find vendors for your event.",
      icon: Search,
    },
    {
      title: "Compare",
      description:
        "Compare photos, package details and listed prices. Ask for a quote if the price is not shown.",
      icon: GitCompare,
    },
    {
      title: "Contact",
      description:
        "Message the vendor and confirm the date, price and terms directly. A message alone does not reserve a booking.",
      icon: MousePointerClick,
    },
    {
      title: "Celebrate",
      description:
        "Choose the vendor that suits your event and keep a written record of your agreed arrangements.",
      icon: PartyPopper,
    },
  ],

  values: [
    {
      title: "Trust & Transparency",
      description:
        "We believe in clear communication and honest relationships above all else.",
      icon: HeartHandshake,
    },
    {
      title: "Innovation",
      description:
        "Continuously refining our platform to deliver a state-of-the-art experience.",
      icon: Lightbulb,
    },
    {
      title: "Customer First",
      description:
        "Every decision we make is centered around improving the user experience.",
      icon: Users,
    },
    {
      title: "Community",
      description:
        "Fostering a supportive network of professionals and clients who inspire each other.",
      icon: Globe,
    },
  ],

  cta: {
    title: "Ready to create something unforgettable?",
    description:
      "Find wedding and event professionals across Sri Lanka and contact them directly to discuss your plans.",
    primaryCTA: "Start Planning",
    primaryLink: "/search",
    secondaryCTA: "Join as a Vendor",
    secondaryLink: "/vendor/register",
  },
};
