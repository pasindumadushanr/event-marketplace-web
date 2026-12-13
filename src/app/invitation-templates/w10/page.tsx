import type { Metadata } from "next";
import { RoseGoldInvitation } from "@/components/invitations/RoseGoldInvitation";
import { invitationTemplates } from "@/lib/invitation-templates";
import { emptyInvitation, type InvitationContent } from "@/lib/invitations";
import { pageMetadata } from "@/lib/seo";

const template = invitationTemplates.find((item) => item.id === "W10")!;

export const metadata: Metadata = {
  ...pageMetadata(
    `${template.name} — Wedding invitation demo | Nakathata.lk`,
    template.description,
    template.demo,
    template.image,
  ),
  robots: { index: false, follow: true },
};

const sample: InvitationContent = {
  ...emptyInvitation,
  partnerOne: "Anjali",
  partnerTwo: "Kavindu",
  welcome: "Together with our families, we invite you to celebrate our wedding.",
  weddingAt: "2027-10-31T19:00:00+05:30",
  venue: "The Kingsbury",
  address: "Colombo, Sri Lanka",
  mapUrl: "https://www.google.com/maps/search/?api=1&query=The+Kingsbury+Colombo",
  story: "We met over tea in Kandy. By the time the rain stopped, we’d already made plans to meet again. Now we get to share our wedding day with you.",
};

export default function RoseGoldDemo() {
  return <RoseGoldInvitation demo content={sample} />;
}
