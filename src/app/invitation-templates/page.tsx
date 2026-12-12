import { InvitationCatalogue } from "@/components/invitations/InvitationCatalogue";
import { pageMetadata } from "@/lib/seo";
export const metadata = pageMetadata(
  "Digital Wedding Invitations in Sri Lanka | Nakathata.lk",
  "Browse digital wedding invitation designs and prices in Sri Lanka. Choose a template, approve your personalised invitation and share the link on WhatsApp.",
  "/invitation-templates",
);
export default function CataloguePage() {
  return <InvitationCatalogue />;
}
