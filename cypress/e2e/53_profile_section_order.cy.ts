export {};

const profile = {
  id: "vendor-test",
  name: "Wedding Studio",
  status: "ACTIVE",
  vendorStatus: "APPROVED",
  description: "Wedding photography",
  categoryId: "photo",
  category: { id: "photo", name: "Photographers" },
  phone: "0771234567",
  email: "test@example.com",
  website: "https://studio.lk",
  facebook: "https://facebook.com/weddingstudio",
  instagram: "https://instagram.com/weddingstudio",
  youtube: "https://youtube.com/@weddingstudio",
  city: "Colombo",
  address: "10 Main Street",
  logo: "/images/brand/nakathata-logo.jpg",
  coverImage: "/images/brand/nakathata-logo.jpg",
  profileSettings: {
    whatsapp: "0771234567",
    faqs: [{ question: "How do we book?", answer: "Contact us." }],
    features: [{ groupName: "Services", features: ["Travel available"] }],
    policies: {
      bookingPolicy: "Contact us",
      cancellationPolicy: "Discuss with us",
    },
  },
  galleries: [
    { id: "g1", type: "IMAGE", url: "/images/brand/nakathata-logo.jpg" },
  ],
  packages: [
    {
      id: "p1",
      name: "Wedding package",
      price: 1000,
      features: [],
      status: "ACTIVE",
    },
  ],
  reviews: [],
};
const publicVendorSlug = Cypress.expose("publicVendorSlug") || profile.id;
const publicProfilePath = `/business/${publicVendorSlug}`;
const publicProfileRequest = `**/discovery/vendors/${publicVendorSlug}`;
const order = [
  "contact",
  "about",
  "gallery",
  "packages",
  "reviews",
  "location",
  "features",
  "availability",
  "hours",
  "faq",
  "policies",
];
function assertMobileOrder() {
  cy.get('[data-profile-section="policies"]').should("exist");
  cy.get("[data-profile-section]").then((elements) => {
    const positions = order.map((name) => {
      const element = [...elements].find(
        (element) => element.getAttribute("data-profile-section") === name,
      )!;
      expect(element, name).to.exist;
      return {
        name,
        top: element.getBoundingClientRect().top,
        bottom: element.getBoundingClientRect().bottom,
      };
    });
    for (let i = 1; i < positions.length; i++)
      expect(
        positions[i].top,
        `${positions[i - 1].name} before ${positions[i].name}`,
      ).to.be.at.least(positions[i - 1].bottom - 1);
  });
}
function assertEvenMobileSpacing() {
  cy.get('[data-profile-section="policies"]').should("exist");
  cy.get("[data-profile-section]").should((elements) => {
    const cards = [...elements]
      .filter((element) => element.getBoundingClientRect().height > 0)
      .filter((element) => !element.parentElement?.closest("[data-profile-section]"))
      .map((element) => ({
        name: element.getAttribute("data-profile-section"),
        rect: element.getBoundingClientRect(),
      }))
      .sort((a, b) => a.rect.top - b.rect.top);
    for (let i = 1; i < cards.length; i++) {
      expect(
        cards[i].rect.top - cards[i - 1].rect.bottom,
        `gap between ${cards[i - 1].name} and ${cards[i].name}`,
      ).to.be.closeTo(20, 1);
    }
  });
}
function openEditor() {
  cy.intercept("GET", "**/vendor/business/onboarding/status", {
    body: { vendorStatus: "APPROVED", emailVerified: true },
  });
  cy.intercept("GET", "**/vendor/business", { body: profile });
  cy.intercept("GET", "**/vendor/packages", { body: profile.packages });
  cy.intercept("GET", "**/vendor/gallery", { body: profile.galleries });
  cy.visit("/vendor", {
    onBeforeLoad(win) {
      win.localStorage.setItem("accessToken", "test-only");
      win.localStorage.setItem(
        "user",
        JSON.stringify({
          id: "vendor-test",
          firstName: "Test",
          roleName: "VENDOR",
        }),
      );
    },
  });
}
describe("Mobile vendor profile section order", () => {
  it("uses the agreed order on the public mobile profile", () => {
    cy.viewport(390, 844);
    cy.intercept("GET", publicProfileRequest, { body: profile });
    cy.visit(publicProfilePath);
    cy.get('[aria-label="Breadcrumb"]').should("be.visible").and("contain.text", "Vendor Profile");
    cy.get('nav[aria-label="Vendor breadcrumb"]').should("not.be.visible");
    cy.get('[data-profile-section="hero"]').should(($hero) => {
      const header = $hero[0].ownerDocument.querySelector('nav[aria-label="Main navigation"]')!;
      expect($hero[0].getBoundingClientRect().top).to.be.at.least(header.getBoundingClientRect().bottom);
    });
    assertMobileOrder();
    assertEvenMobileSpacing();
    cy.get('[data-profile-section="hero"]').within(() => {
      cy.get('[aria-label="Business categories"]').should("contain.text", "Photographers");
      cy.contains("0 (0 Reviews)").should("not.exist");
      cy.get('[data-profile-section="contact"]').should("have.length", 1).within(() => {
        cy.get('[data-testid="vendor-primary-actions"]').should("contain.text", "Chat on WhatsApp").and("contain.text", "Save");
        cy.get('[data-testid="vendor-social-links"] a').should(($links) => {
          const [first, ...others] = [...$links].map((link) => link.getBoundingClientRect());
          expect(first.height).to.be.at.least(44);
          for (const link of others) {
            expect(link.top).to.be.closeTo(first.top, 1);
            expect(link.width).to.be.closeTo(first.width, 1);
          }
        });
        for (const [network, color] of [
          ["Facebook", "rgb(8, 102, 255)"],
          ["Instagram", "rgb(193, 53, 132)"],
          ["YouTube", "rgb(230, 0, 0)"],
        ]) {
          cy.get(`a[aria-label="Visit vendor on ${network}"]`).should("be.visible").find("svg")
            .should(($icon) => {
              expect($icon.css("color")).to.equal(color);
              expect($icon[0].getBoundingClientRect().width).to.be.at.least(20);
            });
        }
        cy.get("summary").should("not.exist");
        cy.get('[data-testid="vendor-direct-contact"]').should("have.css", "border-left-width", "0px");
        cy.get('[data-testid="vendor-direct-contact"]').within(() => {
          cy.contains("h3", "Contact details").should("have.css", "border-bottom-width", "1px");
          cy.contains("h3", "Contact details").should("have.css", "font-size", "16px");
          cy.get('a[href^="tel:"]').should("be.visible");
          cy.get('a[href^="mailto:"]').should("be.visible");
          cy.contains("a", "Visit website").should("be.visible");
        });
      });
    });
    cy.get('main [data-profile-section="contact"]').should("have.length", 1);
    cy.get('[data-profile-section="contact"] a[href^="https://wa.me"]')
      .should("have.length", 1)
      .should("have.attr", "href")
      .and("include", "wa.me/94771234567");
    cy.viewport(390, 960);
    cy.scrollTo("top");
    cy.screenshot("merged-vendor-header-mobile", { capture: "viewport" });
  });
  it("uses the same mobile order in the visual editor and customer preview", () => {
    cy.viewport(375, 812);
    openEditor();
    assertMobileOrder();
    assertEvenMobileSpacing();
    cy.contains("button", "View as customer").click();
    cy.get('[data-profile-section="hero"] [data-profile-section="contact"]').should("be.visible");
    assertMobileOrder();
    assertEvenMobileSpacing();
    cy.get('[aria-label="Edit Name, logo & cover"]').should("not.exist");
  });
  it("keeps editing controls for missing optional sections but hides them from customers", () => {
    cy.viewport(375, 812);
    openEditor();
    const empty = {
      ...profile,
      galleries: [],
      profileSettings: { ...profile.profileSettings, faqs: [], features: [] },
    };
    cy.intercept("GET", "**/vendor/business", { body: empty });
    cy.intercept("GET", "**/vendor/gallery", { body: [] });
    cy.reload();
    cy.get('[data-profile-section="gallery"] button').should("be.visible");
    cy.intercept("GET", publicProfileRequest, { body: empty });
    cy.visit(publicProfilePath);
    cy.get('[data-profile-section="gallery"]').should("not.be.visible");
    cy.get('[data-profile-section="faq"]').should("not.be.visible");
    cy.get('[data-profile-section="features"]').should("not.be.visible");
    assertEvenMobileSpacing();
  });
  for (const width of [320, 430, 768]) {
    it(`keeps equal section gaps at ${width}px in the editor and preview`, () => {
      cy.viewport(width, 900);
      openEditor();
      assertEvenMobileSpacing();
      cy.contains("button", "View as customer").click();
      assertEvenMobileSpacing();
    });
  }
  it("preserves the desktop columns and their original order", () => {
    cy.viewport(1440, 900);
    cy.intercept("GET", publicProfileRequest, { body: profile });
    cy.visit(publicProfilePath);
    cy.get('[aria-label="Breadcrumb"]').should("not.be.visible");
    cy.get('nav[aria-label="Vendor breadcrumb"]').should("be.visible").and("contain.text", profile.name);
    cy.get('[data-profile-section="hero"]').should(($hero) => {
      const heading = $hero[0].querySelector("h1")!.getBoundingClientRect();
      const panel = $hero[0].querySelector('[data-profile-section="contact"]')!.getBoundingClientRect();
      expect(panel.left).to.be.greaterThan(heading.right);
      expect(panel.top).to.be.closeTo(heading.top, 1);
      expect(panel.height, "compact desktop contact area").to.be.at.most(165);
    });
    cy.get('[aria-label="Vendor contact and social media"]').should(($contact) => {
      const contact = $contact[0];
      const chat = contact.querySelector('a[href^="https://wa.me"]')!.getBoundingClientRect();
      const save = contact.querySelector('button[aria-label="Save to shortlist"]')!.getBoundingClientRect();
      const directSection = contact.querySelector('[data-testid="vendor-direct-contact"]')!;
      const direct = directSection.getBoundingClientRect();
      expect(chat.top).to.be.closeTo(save.top, 1);
      expect(save.left).to.be.greaterThan(chat.right);
      expect(direct.top).to.be.closeTo(chat.top, 1);
      expect(direct.left).to.be.greaterThan(save.right);
      expect(Cypress.$(directSection).css("background-color")).to.equal("rgba(0, 0, 0, 0)");
      expect(Cypress.$(directSection).css("border-left-width")).to.equal("1px");
      expect(Cypress.$(directSection).css("border-left-color")).to.equal(Cypress.$(contact).css("border-left-color"));
      expect(Cypress.$(directSection).find("h3").css("border-bottom-width")).to.equal("0px");
      expect(Cypress.$(directSection).find("h3").css("font-size")).to.equal("18px");
      expect(Cypress.$(contact).find('[data-testid="vendor-social-links"]').css("display")).to.equal("flex");
      expect(Cypress.$(contact).css("background-color")).to.equal("rgba(0, 0, 0, 0)");
    });
    cy.get('[data-profile-section="about"]').then(($about) => {
      cy.get('[data-profile-section="availability"]').then(($contact) => {
        expect($about[0].getBoundingClientRect().right).to.be.at.most(
          $contact[0].getBoundingClientRect().left,
        );
      });
    });
    cy.get('[data-profile-section="features"]').then(($features) => {
      cy.get('[data-profile-section="gallery"]').then(($gallery) => {
        expect($features[0].getBoundingClientRect().bottom).to.be.at.most(
          $gallery[0].getBoundingClientRect().top,
        );
      });
    });
    cy.viewport(1280, 900);
    cy.scrollTo("top");
    cy.screenshot("merged-vendor-header-desktop", { capture: "viewport" });
  });
});
