export {};

const savedBusiness = {
  id: "vendor-test",
  name: "Sunrise Photography",
  categoryId: "photo",
  category: { id: "photo", name: "Photography" },
  vendorStatus: "APPROVED",
  status: "INACTIVE",
  description: "Wedding photography in Colombo",
  phone: "0771234567",
  email: "test@example.com",
  city: "Colombo",
  address: "10 Main Street",
  logo: "/images/brand/nakathata-logo.jpg",
  coverImage: "/images/brand/nakathata-logo.jpg",
  profileSettings: { policies: { bookingPolicy: "Contact us first" } },
};
function visitHome(status = "APPROVED", mode = "v1") {
  cy.intercept("GET", "**/vendor/business/onboarding/status", {
    body: { emailVerified: true, vendorStatus: status },
  });
  cy.intercept("GET", "**/vendor/business", { body: { ...savedBusiness, vendorStatus: status } }).as(
    "business",
  );
  cy.intercept("GET", "**/vendor/packages", { body: [] }).as("packages");
  cy.intercept("GET", "**/vendor/gallery", { body: [] });
  cy.visit("/vendor", {
    onBeforeLoad(win) {
      win.localStorage.setItem("accessToken", "local-test-only");
      win.localStorage.setItem("nakathata_vendor_dashboard_mode", mode);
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
describe("Visual business editor as vendor home", () => {
  it("opens the editor even for an existing full-dashboard preference", () => {
    visitHome();
    cy.contains("h1", "Edit My Business Page").should("be.visible");
    cy.get('[aria-label="Edit Name, logo & cover"]').should("be.visible");
    cy.contains("button", "Easy setup").should("not.exist");
    cy.contains("button", "Full dashboard").should("not.exist");
    cy.contains(
      "Your page is hidden. Saving edits does not publish it.",
    ).should("be.visible");
    cy.get('nav[aria-label="Vendor navigation"] a[href="/vendor"]').should(
      "have.attr",
      "aria-current",
      "page",
    );
    cy.get('a[href="/vendor/dashboard"]').should(
      "contain.text",
      "Dashboard & tools",
    );
  });
  it("saves section edits from the home page without changing visibility", () => {
    visitHome();
    cy.intercept("PATCH", "**/vendor/business", (req) => {
      expect(req.body).not.to.have.property("status");
      expect(req.body).not.to.have.property("vendorStatus");
      req.reply({ body: { ...savedBusiness, ...req.body } });
    }).as("save");
    cy.get('[aria-label="Edit Name, logo & cover"]').click();
    cy.contains("label", "Business name")
      .find("input")
      .clear()
      .type("Sunrise Wedding Studio");
    cy.contains("button", "Save changes").click();
    cy.wait("@save");
    cy.get('[data-profile-section="hero"]').should(
      "contain.text",
      "Sunrise Wedding Studio",
    );
  });
  it("keeps the previous dashboard available in the menu", () => {
    visitHome();
    cy.get('a[href="/vendor/dashboard"]').click();
    cy.location("pathname").should("eq", "/vendor/dashboard");
    cy.contains("button", "Easy setup").should("be.visible");
    cy.contains("button", "Full dashboard").should("be.visible");
  });
  it("saves a TikTok profile link from mobile contact details and shows it on the profile", () => {
    cy.viewport(375, 812);
    visitHome();
    const tiktok = "https://www.tiktok.com/@sunriseweddings";
    cy.intercept("PATCH", "**/vendor/business", (req) => {
      expect(req.body.profileSettings).to.have.property("tiktok", tiktok);
      expect(req.body).not.to.have.property("status");
      req.reply({
        body: {
          ...savedBusiness,
          profileSettings: { ...savedBusiness.profileSettings, tiktok },
        },
      });
    }).as("saveTikTok");
    cy.get('[aria-label="Edit Contact details"]').click();
    cy.contains("label", "TikTok profile link").find("input").type("example.com/studio");
    cy.contains("button", "Save changes").click();
    cy.contains("Enter a TikTok profile link").should("be.visible");
    cy.get("@saveTikTok.all").should("have.length", 0);
    cy.contains("label", "TikTok profile link").find("input").clear().type("www.tiktok.com/@sunriseweddings");
    cy.contains("button", "Save changes").click();
    cy.wait("@saveTikTok");
    cy.get('[data-profile-section="contact"] a[aria-label="Visit vendor on TikTok"]')
      .should("be.visible")
      .and("have.attr", "href", tiktok);
    cy.get('[aria-label="Edit Contact details"]').click();
    cy.contains("label", "TikTok profile link").find("input").should("have.value", tiktok);
  });
  for (const status of ["PENDING", "UNDER_REVIEW", "NEEDS_INFO", "REJECTED"])
    it(`lets ${status} vendors edit a private profile`, () => {
      visitHome(status);
      cy.get('[aria-label="Edit Name, logo & cover"]').should("be.visible");
      cy.get(
        'nav[aria-label="Vendor navigation"] a[href="/vendor/dashboard"]',
      ).should("exist");
    });
  it("shows the next action from the first preview through approval and publication", () => {
    cy.viewport(360, 760);
    visitHome("PENDING");
    let status = "PENDING";
    cy.intercept("GET", "**/vendor/business/onboarding/status", (req) => {
      req.reply({ body: {
        emailVerified: true,
        vendorStatus: status,
        status: status === "APPROVED" ? "ACTIVE" : "INACTIVE",
      } });
    });
    cy.intercept("PATCH", "**/vendor/business", (req) => {
      req.reply({ body: { ...savedBusiness, vendorStatus: status } });
    });
    let submits = 0;
    cy.intercept("POST", "**/vendor/business/profile-review", (req) => {
      submits++;
      if (submits === 1) {
        req.reply({ statusCode: 503, body: { message: "Review is temporarily unavailable" } });
        return;
      }
      status = "UNDER_REVIEW";
      req.reply({ body: { vendorStatus: status, reviewStale: false } });
    }).as("submitReview");
    cy.intercept("PATCH", "**/vendor/business/publish").as("publish");
    cy.get("#profile-publication").within(() => {
      cy.contains("h2", "Preview your page before review").should("be.visible");
      cy.contains("button", "Preview my page").click();
      cy.contains("button", "I’ve checked my page").click();
      cy.contains("button", "Submit for review").click();
    });
    cy.wait("@submitReview");
    cy.get("#profile-publication").within(() => {
      cy.contains('[role="alert"]', "Review is temporarily unavailable").should("be.visible");
      cy.contains("button", "Submit for review").click();
    });
    cy.wait("@submitReview");
    cy.get("#profile-publication").within(() => {
      cy.contains("h2", "Waiting for admin approval").should("be.visible");
      cy.contains("button", "Publish my page").should("not.exist");
      cy.then(() => { status = "APPROVED"; });
      cy.contains("button", "Refresh review status").click();
    });
    cy.get("#profile-publication").should("not.exist");
    cy.contains("Your page is live. Saved edits appear publicly.").should("be.visible");
    cy.get("@publish.all").should("have.length", 0);
  });
  it("shows a status error rather than opening the editor on a failed status check", () => {
    visitHome();
    cy.intercept("GET", "**/vendor/business/onboarding/status", {
      statusCode: 503,
      body: {},
    });
    cy.reload();
    cy.contains("We couldn’t check your business status").should("be.visible");
    cy.get('[aria-label="Edit Name, logo & cover"]').should("not.exist");
  });
  it("opens the editor and navigation on a narrow mobile screen", () => {
    cy.viewport(375, 812);
    visitHome();
    cy.contains("h1", "Edit My Business Page").should("be.visible");
    cy.get('[aria-label="Open navigation"]').click();
    cy.get(
      'nav[aria-label="Vendor navigation"] a[href="/vendor/dashboard"]',
    ).should("be.visible");
    cy.get('[aria-label="Close navigation"]').click();
    cy.document().then((doc) =>
      expect(doc.documentElement.scrollWidth).to.be.at.most(375),
    );
  });
});
