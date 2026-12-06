import {
  PolicyPage,
  loadPublishedPolicy,
} from "@/components/policies/PolicyPage";
// The CMS may be asleep or unavailable during deployment. Load policies when
// requested rather than requiring the backend to answer during next build.
export const dynamic = "force-dynamic";
export async function generateMetadata() {
  const page = await loadPublishedPolicy("privacy-policy");
  return {
    title: page.metaTitle || "Privacy Policy | Nakathata.lk Marketplace",
    description:
      page.metaDescription ||
      "How Nakathata.lk uses account details, inquiries, analytics, and optional nearby search information.",
    alternates: { canonical: "/privacy" },
  };
}
export default function PrivacyPage() {
  return (
    <PolicyPage slug="privacy-policy">
      <section
        id="whatsapp-support"
        aria-labelledby="whatsapp-support-heading"
        className="mt-8 space-y-4 rounded-2xl border border-slate-200 bg-white p-5 leading-relaxed text-slate-700 sm:p-8"
      >
        <h2 id="whatsapp-support-heading" className="text-xl font-bold text-slate-900">
          WhatsApp support and automated replies
        </h2>
        <p>
          When you message Nakathata.lk on WhatsApp, we receive your phone number,
          your WhatsApp display name when provided, and the messages or files
          you choose to send. We use this information to respond to customer and
          vendor questions, assist with profiles, and handle digital invitation inquiries.
        </p>
        <p>
          Our support chat may use automated replies to show menus, send help
          links, and collect the details needed to answer your request. Our team
          may read the conversation and take over when you need further help.
          WhatsApp, a Meta service, processes information to deliver these messages.
          See <a className="font-medium underline" href="https://www.whatsapp.com/legal/privacy-policy">WhatsApp’s Privacy Policy</a>.
        </p>
        <p>
          If you contact a vendor using the WhatsApp link on their profile,
          that conversation goes directly to the vendor, not our support chat.
          Please don’t send passwords, verification codes, or payment card details.
        </p>
        <p>
          To ask us to delete information from your Nakathata.lk WhatsApp support
          conversation, use our <a className="font-medium underline" href="/contact">Contact page</a>.
          Mention that it’s a WhatsApp data deletion request and include the phone
          number you used so we can find the conversation. Our general retention
          and deletion information above also applies.
        </p>
      </section>
    </PolicyPage>
  );
}
