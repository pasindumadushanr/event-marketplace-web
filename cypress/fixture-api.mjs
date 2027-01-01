// Test-only API for server-rendered pages. Browser API calls are intercepted by
// the specs. Never used by production or deployment start commands.
import { createServer } from "node:http";
const business = {
  id: "vendor-test",
  name: "Sunrise Photography",
  description: "Wedding photography in Colombo",
  status: "ACTIVE",
  vendorStatus: "APPROVED",
  phone: "0771234567",
  email: "test@example.com",
  address: "Colombo",
  city: "Colombo",
  logo: "/images/brand/nakathata-logo.jpg",
  coverImage: "/images/brand/nakathata-logo.jpg",
  category: { id: "photo", name: "Photography" },
  packages: [],
  galleries: [],
  reviews: [],
  unavailableDates: ["2099-01-01"],
  profileSettings: {
    policies: { bookingPolicy: "Contact us before booking" },
    hours: [],
  },
};
createServer((request, response) => {
  response.setHeader("Content-Type", "application/json");
  response.setHeader("Access-Control-Allow-Origin", "*");
  response.setHeader(
    "Access-Control-Allow-Headers",
    "Content-Type, Authorization",
  );
  response.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  if (request.method === "OPTIONS") {
    response.statusCode = 204;
    response.end();
    return;
  }
  if (request.url === "/admin/cms/public/platform-settings") {
    response.end(
      JSON.stringify({
        general: {
          siteName: "Nakathata.lk",
          contactEmail: "support@nakathata.lk",
          supportPhone: "",
          contactAddress: "Sri Lanka",
          currency: "LKR",
        },
        seo: {
          metaTitle: "Nakathata.lk | Owner-reviewed wedding marketplace",
          metaDescription:
            "Owner-edited search description for wedding vendors across Sri Lanka, provided by the settings API.",
          keywords: "weddings, owner-edited",
        },
        social: {
          website: "https://nakathata.lk",
          facebook: "https://web.facebook.com/profile.php?id=61595001868271",
          instagram: "https://www.instagram.com/nakathata.lk/",
          linkedin: "",
          twitter: "",
          youtube: "https://www.youtube.com/channel/UCYSC4gU8KyQuhFn7p3RUjMw",
          tiktok: "https://www.tiktok.com/@nakathata.lk",
        },
        analytics: { googleAnalyticsId: null },
      }),
    );
  } else if (request.url?.startsWith("/admin/cms/public/pages/")) {
    const slug = request.url.split("/").pop();
    response.end(
      JSON.stringify({
        slug,
        title:
          slug === "privacy-policy" ? "Privacy Policy" : "Terms of Service",
        content:
          "<h2>Published policy</h2><p>Fixture policy content for isolated tests.</p>",
        updatedAt: "2026-10-01T00:00:00Z",
      }),
    );
  } else if (request.url === "/admin/cms/public/faqs")
    response.end(
      JSON.stringify([
        {
          id: "faq-general",
          category: "GENERAL",
          question: "What is Nakathata.lk?",
          answer:
            "Nakathata.lk is a premium marketplace connecting customers with wedding and event vendors.",
          sortOrder: 0,
        },
        {
          id: "faq-customers",
          category: "CUSTOMERS",
          question: "Do I need an account to browse vendors?",
          answer: "No. Browse public vendor profiles without an account.",
          sortOrder: 1,
        },
        {
          id: "faq-account",
          category: "ACCOUNT",
          question: "How do I change my password?",
          answer: "Use Account Settings > Security.",
          sortOrder: 2,
        },
      ]),
    );
  else if (request.url === "/public/invitations/live-demo-wedding")
    response.end(JSON.stringify({slug:'live-demo-wedding',templateId:'W01',content:{partnerOne:'Amaya',partnerTwo:'Kasun',welcome:'Celebrate with us',weddingAt:'2027-09-18T16:00:00+05:30',venue:'The Kingsbury',address:'Colombo',mapUrl:'https://maps.app.goo.gl/example',rsvpPhone:'94771234567',couplePhoto:'/images/invitations/w01-demo-couple.jpg',story:'Our story',gallery:[],music:true}}));
  else if (request.url?.startsWith("/discovery/vendors/vendor-test"))
    response.end(JSON.stringify(business));
  else if (request.url === "/discovery/sitemap")
    response.end(
      JSON.stringify([
        { slug: business.id, updatedAt: "2026-10-05T00:00:00Z" },
      ]),
    );
  else if (request.url === "/business-categories")
    response.end(
      JSON.stringify([
        {
          id: "photo",
          name: "Photography",
          slug: "photography",
          parentId: null,
          status: "ACTIVE",
          businessCount: 1,
        },
        {
          id: "photo-weddings",
          name: "Wedding Photography",
          slug: "mc002-wedding-photography",
          parentId: "photo",
          status: "ACTIVE",
          businessCount: 1,
        },
      ]),
    );
  else if (request.url === "/admin/cms/public/blog")
    response.end(
      JSON.stringify([
        {
          slug: "wedding-guide",
          title: "Wedding Planning Guide",
          excerpt: "Plan your Sri Lankan wedding.",
          publishedAt: "2026-10-05T00:00:00Z",
        },
      ]),
    );
  else if (request.url === "/admin/cms/public/blog/wedding-guide")
    response.end(
      JSON.stringify({
        slug: "wedding-guide",
        title: "Wedding Planning Guide",
        excerpt: "Plan your Sri Lankan wedding.",
        content: "<p>Wedding planning in Sri Lanka</p>",
        publishedAt: "2026-10-05T00:00:00Z",
      }),
    );
  else if (
    request.url?.startsWith("/discovery/search?categorySlug=photography")
  )
    response.end(
      JSON.stringify({
        data: [{ ...business, rating: 0, reviewCount: 0, startingPrice: 0 }],
        meta: { total: 1, page: 1, totalPages: 1 },
      }),
    );
  else if (request.url?.startsWith("/discovery/search"))
    response.end(
      JSON.stringify({ data: [], meta: { total: 0, page: 1, totalPages: 0 } }),
    );
  else {
    response.statusCode = 404;
    response.end("{}");
  }
}).listen(3021, "127.0.0.1", () => console.log("Test fixture API on 3021"));
