import type { Metadata } from "next";
import { SageInvitation } from "@/components/invitations/SageInvitation";
import { emptyInvitation, type InvitationContent } from "@/lib/invitations";

export const metadata: Metadata = {
  title: "Sage & Crystal — Wedding invitation demo | Nakathata.lk",
  description: "An elegant wedding invitation with sage curtains and crystal chandeliers, a wedding timeline and WhatsApp RSVP.",
  robots: { index: false, follow: true },
};

const demo: InvitationContent = {
  ...emptyInvitation,
  partnerOne: "Amaya",
  partnerTwo: "Sanjuka",
  welcome: "With the blessings of our families, we invite you to join us for a joyful celebration.",
  weddingAt: "2027-12-12T15:30:00+05:30",
  venue: "Lakeside Garden",
  address: "Kandy, Sri Lanka",
  mapUrl: "https://www.google.com/maps/search/?api=1&query=Kandy+Lake",
  ceremonyLabel: "Poruwa Ceremony",
  receptionAt: "17:00",
  dinnerAt: "19:00",
  dressCode: "Garden formal · soft tones and natural textures",
};

export default function SageDemo() {
  return <SageInvitation content={demo} demo />;
}
