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
function visitHome(status = "APPROVED", mode = "v1", packages: unknown[] = []) {
  cy.intercept("GET", "**/vendor/business/onboarding/status", {
    body: { emailVerified: true, vendorStatus: status },
  });
  cy.intercept("GET", "**/vendor/business", { body: { ...savedBusiness, vendorStatus: status } }).as(
    "business",
  );
  cy.intercept("GET", "**/vendor/packages", { body: packages }).as("packages");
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
  it("saves years in business and hides it again when cleared", () => {
    const field = () => cy.contains("label", "Years in business (optional)").find("input");
    let settings = { ...savedBusiness.profileSettings, yearsOfExperience: null as number | null };
    visitHome();
    cy.intercept("GET", "**/vendor/business", (request) => request.reply({ body: { ...savedBusiness, profileSettings: settings } }));
    cy.intercept("PATCH", "**/vendor/business", (request) => {
      settings = { ...settings, ...request.body.profileSettings };
      request.reply({ body: { ...savedBusiness, profileSettings: settings } });
    }).as("saveExperience");
    cy.reload();
    cy.get('[data-profile-section="about"]').contains("Experience").should("not.exist");
    cy.get('[aria-label="Edit About your business"]').click();
    field().should("have.value", "").type("1");
    cy.get('[data-profile-section="about"]').contains("1 year in business").should("exist");
    field().clear().type("2");
    cy.contains("button", "Save changes").click();
    cy.wait("@saveExperience").its("request.body.profileSettings.yearsOfExperience").should("equal", 2);
    cy.get('[data-profile-section="about"]').contains("2 years in business").should("be.visible");
    cy.reload();
    cy.get('[aria-label="Edit About your business"]').click();
    field().should("have.value", "2").clear();
    cy.contains("button", "Save changes").click();
    cy.wait("@saveExperience").then(({ request }) => {
      expect(request.body.profileSettings.yearsOfExperience).to.equal(null);
    });
    cy.reload();
    cy.get('[data-profile-section="about"]').should("not.contain", "Experience");
  });

  it("edits dates in the mobile Availability panel without leaving the profile editor", () => {
    const availability = '[data-profile-section="availability"]';
    const editor = '[aria-label="Editing Availability"]';
    cy.viewport(375, 812);
    cy.intercept("GET", "**/bookings/vendor", { body: [] });
    cy.intercept("PATCH", "**/vendor/business", { body: savedBusiness }).as("saveAvailability");
    visitHome();

    cy.contains("button", "View as customer").click();
    cy.get(availability).contains("button", "Edit availability").should("not.exist");
    cy.contains("button", "Back to editing").click();
    cy.get(availability).contains("button", "Edit availability").click();
    cy.get(editor).within(() => {
      cy.contains("button", "Block dates").should("be.visible");
      cy.get('button[aria-label$=", No mark"]').first().click();
      cy.get('input[value="unavailable"]').check();
      cy.contains("button", "Save changes").click();
      cy.get('button[aria-label$=", Unavailable"]').should("exist");
      cy.get('button[aria-label="Close editor"]').click();
    });
    cy.wait("@saveAvailability").its("request.body.profileSettings.blockedDates").should("have.length", 1);
    cy.location("pathname").should("eq", "/vendor");
    cy.get(editor).should("not.exist");
    cy.get(availability).get('time[title="Unavailable"]').should("exist");
  });

  it("distinguishes blocked dates from dates customers should confirm on the profile calendar", () => {
    const today = new Date();
    const nextMonth = new Date(today.getFullYear(), today.getMonth() + 1, 1);
    const month = `${nextMonth.getFullYear()}-${String(nextMonth.getMonth() + 1).padStart(2, "0")}`;
    cy.viewport(375, 812);
    visitHome();
    cy.intercept("GET", "**/vendor/business", { body: {
      ...savedBusiness,
      profileSettings: { ...savedBusiness.profileSettings, blockedDates: [`${month}-10`] },
    } });
    cy.reload();
    cy.contains("button", "View as customer").click();
    cy.get('[data-profile-section="availability"]').within(() => {
      cy.get('button[aria-label="Next month"]').click();
      cy.get(`time[datetime="${month}-10"]`).should("have.class", "bg-rose-100").and("contain.text", "Unavailable");
      cy.get(`time[datetime="${month}-11"]`).should("have.class", "bg-emerald-100").and("contain.text", "Not marked unavailable");
      cy.contains("Contact the vendor to confirm your date.").should("exist");
    });
  });

  it("switches between a saved weekly schedule and 24/7 opening hours", () => {
    const hours = [{ day: "Monday", openTime: "07:00", closeTime: "21:00", isClosed: false }];
    let settings = { ...savedBusiness.profileSettings, hours, openAroundTheClock: false };
    visitHome();
    cy.intercept("GET", "**/vendor/business", (request) => request.reply({ body: { ...savedBusiness, profileSettings: settings } }));
    cy.intercept("PATCH", "**/vendor/business", (request) => {
      const change = request.body.profileSettings;
      if (change.openAroundTheClock) {
        expect(change).not.to.have.property("hours");
      } else {
        expect(change.hours).to.deep.equal(hours);
      }
      settings = { ...settings, ...change };
      request.reply({ body: { ...savedBusiness, profileSettings: settings } });
    }).as("saveHours");
    cy.reload();
    cy.get('[aria-label="Edit Opening hours"]').click();
    cy.get('input[type="time"]').first().should("have.value", "07:00");
    cy.contains("label", "Open 24 hours, 7 days a week").find("input").check();
    cy.get('input[type="time"]').should("not.exist");
    cy.contains("button", "Save changes").click();
    cy.wait("@saveHours");
    cy.contains("button", "View as customer").click();
    cy.get('[data-profile-section="hours"]').contains("Open 24 hours, 7 days a week").should("exist");
    cy.get('[data-profile-section="hours"]').contains("Monday").should("not.exist");
    cy.reload();
    cy.get('[aria-label="Edit Opening hours"]').click();
    cy.contains("label", "Open 24 hours, 7 days a week").find("input").should("be.checked").uncheck();
    cy.get('input[type="time"]').first().should("have.value", "07:00");
    cy.contains("button", "Save changes").click();
    cy.wait("@saveHours");
    cy.get('[data-profile-section="hours"]').contains("07:00 - 21:00").should("exist");
  });

  it("saves island-wide coverage without changing the business city", () => {
    visitHome();
    cy.intercept("PATCH", "**/vendor/business", (request) => {
      expect(request.body.city).to.equal("Colombo");
      expect(request.body.profileSettings.servesIslandWide).to.equal(true);
      request.reply({ body: savedBusiness });
    }).as("saveCoverage");
    cy.get('[aria-label="Edit Location"]').click();
    cy.contains("label", "I serve customers island-wide").find('input[type="checkbox"]').should("not.be.checked").check();
    cy.contains("button", "Save changes").click();
    cy.wait("@saveCoverage");
  });

  it("shows the existing cover at the top of the profile when there is no separate banner", () => {
    visitHome();
    cy.contains("button", "View as customer").click();
    cy.get('[data-testid="profile-banner"] img').should("have.attr", "src", savedBusiness.coverImage);
  });

  it("uses a compact header when the vendor has neither image", () => {
    visitHome();
    cy.intercept("GET", "**/vendor/business", { body: { ...savedBusiness, coverImage: "" } });
    cy.reload();
    cy.contains("button", "View as customer").click();
    cy.get('[data-testid="profile-banner"]').should("not.exist");
    cy.contains("h1", "Sunrise Photography").should("be.visible");
  });

  it("uploads and previews a separate profile banner without changing the vendor card", () => {
    const banner = "/test-wide-banner.svg";
    cy.intercept("GET", banner, {
      headers: { "content-type": "image/svg+xml" },
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="400"><rect width="100%" height="100%" fill="tan"/></svg>',
    });
    visitHome();
    cy.intercept("POST", "**/vendor/business/upload", { body: { url: banner } }).as("uploadBanner");
    cy.intercept("PATCH", "**/vendor/business", (request) => {
      expect(request.body.coverImage).to.equal(savedBusiness.coverImage);
      expect(request.body.profileSettings).not.to.have.property("vendorCardCover");
      expect(request.body.profileSettings.profileBannerImage).to.equal(banner);
      expect(request.body.profileSettings.profileBannerFrame).to.include({ mode: "fill", zoom: 100 });
      request.reply({ body: savedBusiness });
    }).as("saveBanner");
    cy.get('[aria-label="Edit Name, logo & cover"]').click();
    cy.contains("label", "Upload profile banner").find('input[type="file"]').selectFile("public/images/brand/nakathata-logo.jpg");
    cy.contains("button", "Mobile", { matchCase: true }).click();
    cy.get('[data-testid="profile-banner-framing-preview"]').should("have.css", "aspect-ratio", "2 / 1");
    cy.contains("button", "Desktop", { matchCase: true }).click();
    cy.get('[data-testid="profile-banner-framing-preview"]').should("have.css", "aspect-ratio", "4 / 1");
    cy.contains("button", "Save changes").click();
    cy.wait(["@uploadBanner", "@saveBanner"]);
    cy.contains("button", "View as customer").click();
    for (const width of [390, 1440]) {
      cy.viewport(width, 900);
      cy.get('[data-testid="profile-banner"]').should("have.css", "aspect-ratio", width === 390 ? "2 / 1" : "4 / 1");
      cy.get('img[alt="Sunrise Photography Cover"]').should("have.attr", "src", banner);
    }
  });

  it("previews and saves cover framing without replacing the original upload", () => {
    visitHome();
    const originalUrl = "/images/brand/nakathata-logo.jpg?original";
    let saved = savedBusiness;
    cy.intercept("POST", "**/vendor/business/upload", { body: { url: originalUrl } }).as("coverUpload");
    cy.intercept("PATCH", "**/vendor/business", (req) => {
      expect(req.body.coverImage).to.equal(originalUrl);
      expect(req.body.profileSettings.vendorCardCover).to.include({ mode: "fill", zoom: 150 });
      expect(req.body.profileSettings.vendorCardCover.x).to.be.greaterThan(50);
      saved = { ...savedBusiness, ...req.body };
      req.reply({ body: saved });
    }).as("saveFraming");
    cy.get('[aria-label="Edit Name, logo & cover"]').click();
    cy.contains("label", "Replace cover photo").find('input[type="file"]').selectFile("public/images/brand/nakathata-logo.jpg");
    const preview = '[data-testid="vendor-cover-framing-preview"]';
    cy.get(`${preview} img`).should("have.css", "object-fit", "contain");
    cy.contains("button", "Fill the frame").click();
    cy.contains("label", "Zoom").find('input[type="range"]').then(($input) => {
      const input = $input[0] as HTMLInputElement;
      const browser = input.ownerDocument.defaultView!;
      const prototype = Object.getPrototypeOf(input);
      Object.getOwnPropertyDescriptor(prototype, "value")!.set!.call(input, "150");
      input.dispatchEvent(new browser.Event("input", { bubbles: true }));
    });
    cy.get(`${preview} img`).should(($img) => {
      expect(($img[0] as HTMLImageElement).naturalWidth).to.be.greaterThan(0);
      expect(($img[0] as HTMLImageElement).style.transform).to.equal("scale(1.5)");
    });
    cy.get(preview).then(($frame) => { cy.stub($frame[0], "setPointerCapture"); });
    cy.get(preview).trigger("pointerdown", { eventConstructor: "PointerEvent", pointerId: 1, isPrimary: true, button: 0, clientX: 100, clientY: 100 });
    cy.get(preview).trigger("pointermove", { eventConstructor: "PointerEvent", pointerId: 1, isPrimary: true, clientX: 75, clientY: 100 });
    cy.contains("button", "Save changes").click();
    cy.wait(["@coverUpload", "@saveFraming"]);
    cy.then(() => { cy.intercept("GET", "**/vendor/business", { body: saved }); });
    cy.reload();
    cy.get('[aria-label="Edit Name, logo & cover"]').click();
    cy.contains("button", "Fill the frame").should("have.attr", "aria-pressed", "true");
    cy.get(`${preview} img`).should("have.attr", "src", originalUrl);
  });
  it("fits portrait and landscape service images without cropping", () => {
    const images = [
      { name: "Portrait offer", width: 240, height: 640, image: "/test-portrait-offer.svg" },
      { name: "Landscape offer", width: 640, height: 240, image: "/test-landscape-offer.svg" },
    ];
    for (const { image, width, height } of images) {
      cy.intercept("GET", image, {
        headers: { "content-type": "image/svg+xml" },
        body: `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="100%" height="100%" fill="tan" /></svg>`,
      });
    }
    cy.viewport(390, 844);
    visitHome("APPROVED", "v1", images.map(({ name, image }, index) => ({
      id: `offer-${index}`,
      name,
      image,
      price: 1000,
      features: [],
      status: "ACTIVE",
    })));
    cy.contains("button", "View as customer").click();
    for (const width of [390, 1440]) {
      cy.viewport(width, 900);
      for (const image of images) {
        cy.get(`[data-profile-section="packages"] img[alt="${image.name}"]`)
          .scrollIntoView()
          .should("be.visible")
          .should(($image) => {
            const element = $image[0] as HTMLImageElement;
            expect(Cypress.$(element).css("object-fit")).to.equal("contain");
            expect(element.naturalWidth).to.equal(image.width);
            expect(element.naturalHeight).to.equal(image.height);
            expect(element.getBoundingClientRect().height).to.be.at.most(416);
          });
      }
    }
  });
  it("keeps starting price and response time out of the mobile banner", () => {
    cy.viewport(390, 844);
    visitHome("APPROVED", "v1", [{
      id: "p1",
      name: "Wedding package",
      price: 1000,
      features: [],
      status: "ACTIVE",
    }]);
    cy.contains("button", "View as customer").click();
    cy.get(".business-profile-hero")
      .should("contain.text", savedBusiness.name)
      .and("not.contain.text", "Starting From")
      .and("not.contain.text", "LKR 1,000")
      .and("not.contain.text", "Responds")
      .and("not.contain.text", "Custom Quote");
    cy.get('[data-profile-section="packages"]').should("contain.text", "1,000");
  });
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
  it("allows basic profiles to submit without a logo, contact or preview", () => {
    cy.viewport(360, 760);
    visitHome("PENDING");
    cy.intercept("GET", "**/vendor/business", {body:{...savedBusiness, vendorStatus:"PENDING",phone:"",logo:""}});
    cy.get("#profile-publication").within(() => {
      cy.contains("button","Send for approval").should("be.visible").and("be.enabled");
      cy.contains("button","Preview my page").should("not.exist");
    });
  });
  it("submits in one click, supports retry and goes live on approval", () => {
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
      cy.contains("h2", "Ready to send for admin approval").should("be.visible");
      cy.contains("button", "Send for approval").should("be.enabled");
    });
    cy.get("#profile-approval-footer").contains("button", "Send for approval").scrollIntoView().should("be.visible").click();
    cy.wait("@submitReview");
    cy.get("#profile-approval-footer").should("contain", "Review is temporarily unavailable");
    cy.get("#profile-publication").within(() => {
      cy.contains('[role="alert"]', "Review is temporarily unavailable").should("be.visible");
      cy.contains("button", "Send for approval").click();
    });
    cy.wait("@submitReview");
    cy.get("#profile-approval-footer").should("contain", "Waiting for admin approval").find("button").should("not.exist");
    cy.get("#profile-publication").within(() => {
      cy.contains("h2", "Waiting for admin approval").should("be.visible");
      cy.contains("button", "Publish my page").should("not.exist");
      cy.then(() => { status = "APPROVED"; });
      cy.contains("button", "Refresh review status").click();
    });
    cy.get("#profile-publication").should("not.exist");
    cy.get("#profile-approval-footer").should("not.exist");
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
  it("opens the edit panel near the top on phones and keeps its actions visible", () => {
    cy.viewport(375, 640);
    visitHome();
    cy.get('[aria-label="Edit Opening hours"]').click();
    const panel = '[aria-label="Editing Opening hours"]';
    cy.get(panel).should(($panel) => {
      const box = $panel[0].getBoundingClientRect();
      expect(box.top).to.be.within(30, 58);
      expect(box.bottom).to.be.greaterThan(600);
    });
    cy.get(panel).find(".visual-fields").should(($fields) => {
        expect($fields[0].getBoundingClientRect().height).to.be.greaterThan(420);
    }).scrollTo("bottom");
    cy.get(panel).contains("button", "Save changes").should("be.visible");
    cy.get(panel).find('button[aria-label="Close editor"]').should("be.visible");
    cy.viewport(1440, 900);
    cy.get(panel).should("have.css", "top", "80px").and("have.css", "width", "340px");
  });
});
