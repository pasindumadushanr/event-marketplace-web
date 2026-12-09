import { DEFAULT_PLATFORM } from "../../src/lib/platform-settings";

const categories = [
  {
    id: "photo",
    name: "Photography",
    slug: "photography",
    status: "ACTIVE",
    parentId: null,
  },
  {
    id: "video",
    name: "Videography",
    slug: "videography",
    status: "ACTIVE",
    parentId: null,
  },
];
const original = {
  id: "vendor-test",
  name: "Sunrise Photo & Film",
  categoryId: "photo",
  category: categories[0],
  categoryIds: ["photo"],
  categories: [categories[0]],
  description: "Wedding photography and films",
  status: "ACTIVE",
  vendorStatus: "APPROVED",
  phone: "0771234567",
  email: "studio@example.com",
  address: "Colombo",
  city: "Colombo",
  logo: "/images/brand/nakathata-logo.jpg",
  coverImage: "/images/brand/nakathata-logo.jpg",
  profileSettings: { policies: { bookingPolicy: "Contact us first" } },
  packages: [],
  galleries: [],
  reviews: [],
};
function auth(win: Window) {
  win.localStorage.setItem("accessToken", "test-only");
  win.localStorage.setItem(
    "user",
    JSON.stringify({ id: "v1", firstName: "Test", roleName: "VENDOR" }),
  );
}
describe("Multiple categories for one vendor", () => {
  beforeEach(() => {
    cy.intercept("GET", "**/admin/cms/public/platform-settings", {
      body: { ...DEFAULT_PLATFORM, analytics: { googleAnalyticsId: "" } },
    });
    cy.intercept("GET", "**/admin/cms/public/settings/*", { body: {} });
    cy.intercept("GET", "**/business-categories", { body: categories });
    cy.intercept("GET", "**/vendor/business/onboarding/status", {
      body: { vendorStatus: "APPROVED", emailVerified: true },
    });
  });
  it("offers the new catalogue without reopening unselected legacy categories", () => {
    const catalogue = Array.from({ length: 17 }, (_, index) => ({
      id: `root-${index + 1}`, name: `Main category ${index + 1}`,
      slug: `mc${String(index + 1).padStart(3, "0")}-catalogue`, status: "ACTIVE", parentId: null,
    }));
    cy.intercept("GET", "**/business-categories", { body: [...categories, ...catalogue] });
    cy.intercept("GET", "**/vendor/business", { body: original });
    cy.visit("/vendor/business/general", { onBeforeLoad: auth });
    cy.contains("label", "Photography (existing selection)").find("input").should("be.checked");
    cy.contains("label", /^Videography$/).should("not.exist");
    cy.get('[data-testid="business-category-selector"] > fieldset').first().find('input[type="checkbox"]').should("have.length", 18);
    cy.contains("label", "Main category 17").find("input").check();
    cy.contains("label", "Photography (existing selection)").find("input").should("be.checked");
  });
  it("reveals only matching subcategories and saves the specific choices on one profile", () => {
    cy.viewport(390, 844);
    cy.intercept("GET", "**/business-categories", { body: [
      ...categories,
      { id: "photo-weddings", name: "Wedding Photography", slug: "wedding-photography", status: "ACTIVE", parentId: "photo" },
      { id: "video-weddings", name: "Wedding Videography", slug: "wedding-videography", status: "ACTIVE", parentId: "video" },
      { id: "photo-candid", name: "Candid Photography", slug: "candid-photography", status: "ACTIVE", parentId: "photo-weddings" },
    ] });
    let saved = structuredClone(original);
    cy.intercept("GET", "**/vendor/business", (request) => request.reply({ body: saved }));
    cy.intercept("PATCH", "**/vendor/business", (request) => {
      saved = { ...saved, ...request.body, categoryIds: request.body.profileSettings.categoryIds };
      request.reply({ body: saved });
    }).as("saveGroupedCategories");
    cy.visit("/vendor/business/general", { onBeforeLoad: auth });
    cy.contains("label", /^Wedding Photography$/).should("be.visible");
    cy.contains("label", /^Wedding Videography$/).should("not.exist");
    cy.contains("label", /^Candid Photography$/).should("not.exist");
    cy.contains("label", /^Videography$/).find("input").check();
    cy.contains("label", /^Wedding Videography$/).should("be.visible").find("input").check();
    cy.contains("label", /^Wedding Photography$/).find("input").check();
    cy.contains("label", /^Candid Photography$/).find("input").check();
    cy.contains("label", "Primary category on your profile").find("select").should("have.value", "photo-candid");
    cy.contains("button", "Save Changes").click();
    cy.wait("@saveGroupedCategories").its("request.body.profileSettings.categoryIds")
      .should("deep.equal", ["photo-candid", "video-weddings"]);
    cy.reload();
    cy.contains("label", /^Candid Photography$/).find("input").should("be.checked");
    cy.contains("label", /^Videography$/).find("input").uncheck();
    cy.contains("label", /^Wedding Videography$/).should("not.exist");
    cy.contains("label", /^Candid Photography$/).find("input").should("be.checked");
  });
  it("saves, reloads and removes custom category requests on mobile", () => {
    cy.viewport(390, 844);
    let saved = structuredClone(original);
    cy.intercept("GET", "**/vendor/business", (req) => req.reply({ body: saved }));
    cy.intercept("PATCH", "**/vendor/business", (req) => {
      saved = {
        ...saved,
        ...req.body,
        profileSettings: {
          ...saved.profileSettings,
          ...req.body.profileSettings,
        },
      };
      req.reply({ body: saved });
    }).as("saveCustom");
    cy.visit("/vendor/business/general", { onBeforeLoad: auth });
    cy.contains("button", "Can’t find your category?").click();
    cy.contains("label", "Custom category")
      .parent()
      .find("input")
      .type("Wedding invitation designer");
    cy.contains("button", "Add category").click();
    cy.contains("label", "Custom category")
      .parent()
      .find("input")
      .type("wedding invitation designer");
    cy.contains("button", "Add category").click();
    cy.contains("You already added this category").should("be.visible");
    cy.contains("button", "Save Changes").click();
    cy.wait("@saveCustom")
      .its("request.body.profileSettings.customCategoryRequests")
      .should("deep.equal", ["Wedding invitation designer"]);
    cy.reload();
    cy.get('[aria-label="Requested categories"]').should(
      "contain.text",
      "Wedding invitation designer",
    );
    cy.get(
      '[aria-label="Remove requested category Wedding invitation designer"]',
    ).click();
    cy.contains("button", "Save Changes").click();
    cy.wait("@saveCustom")
      .its("request.body.profileSettings.customCategoryRequests")
      .should("deep.equal", []);
    cy.document().then((doc) =>
      expect(doc.documentElement.scrollWidth).to.be.at.most(390),
    );
  });
  it("keeps the existing main category, saves another, reloads and removes it", () => {
    let saved = structuredClone(original);
    cy.intercept("GET", "**/vendor/business", (req) =>
      req.headers.authorization ? req.reply({ body: saved }) : req.continue(),
    );
    cy.intercept("PATCH", "**/vendor/business", (req) => {
      expect(req.body).not.to.have.property("categoryIds");
      expect(req.body.categoryId).to.equal("photo");
      expect(req.body.profileSettings.categoryIds).to.include("photo");
      saved = {
        ...saved,
        ...req.body,
        categoryIds: req.body.profileSettings.categoryIds,
        profileSettings: {
          ...saved.profileSettings,
          ...req.body.profileSettings,
        },
        categories: categories.filter((c) =>
          req.body.profileSettings.categoryIds.includes(c.id),
        ),
      };
      req.reply({ body: saved });
    }).as("saveCategories");
    cy.visit("/vendor/business/general", { onBeforeLoad: auth });
    cy.contains("label", /^Photography$/).find("input").should("be.checked");
    cy.contains('label:has(input[type="checkbox"])', "Videography")
      .find('input[type="checkbox"]')
      .check();
    cy.contains("button", "Save Changes").click();
    cy.wait("@saveCategories")
      .its("request.body.profileSettings.categoryIds")
      .should("deep.equal", ["photo", "video"]);
    cy.reload();
    cy.contains('label:has(input[type="checkbox"])', "Videography")
      .find('input[type="checkbox"]')
      .should("be.checked");
    cy.viewport(390, 844);
    cy.get('[data-testid="business-category-selector"]').scrollIntoView();
    cy.document().then((doc) =>
      expect(doc.documentElement.scrollWidth).to.be.at.most(390),
    );
    cy.screenshot("multiple-categories-mobile", { capture: "viewport" });
    cy.contains('label:has(input[type="checkbox"])', "Videography")
      .find('input[type="checkbox"]')
      .uncheck();
    cy.contains("button", "Save Changes").click();
    cy.wait("@saveCategories")
      .its("request.body.profileSettings.categoryIds")
      .should("deep.equal", ["photo"]);
    cy.then(() =>
      expect(saved.profileSettings.policies.bookingPolicy).to.equal(
        "Contact us first",
      ),
    );
  });
  it("keeps selected categories when saving fails", () => {
    cy.intercept("GET", "**/vendor/business", (req) =>
      req.headers.authorization
        ? req.reply({ body: original })
        : req.continue(),
    );
    cy.intercept("PATCH", "**/vendor/business", {
      statusCode: 500,
      body: { message: "Please try again" },
    });
    cy.visit("/vendor/business/general", { onBeforeLoad: auth });
    cy.contains('label:has(input[type="checkbox"])', "Videography")
      .find('input[type="checkbox"]')
      .check();
    cy.contains("button", "Save Changes").click();
    cy.contains("Please try again").should("be.visible");
    cy.contains('label:has(input[type="checkbox"])', "Videography")
      .find('input[type="checkbox"]')
      .should("be.checked");
  });
  it("submits multiple categories and the selected province in new vendor onboarding", () => {
    cy.intercept("GET", "**/vendor/business", (req) =>
      req.headers.authorization
        ? req.reply({ statusCode: 404 })
        : req.continue(),
    );
    cy.intercept("GET", "**/vendor/business/onboarding/status", {
      body: { vendorStatus: "NOT_STARTED", emailVerified: true },
    });
    cy.intercept("POST", "**/vendor/business/upload", { body: { url: "/images/brand/nakathata-logo.jpg" } });
    cy.intercept("POST", "**/vendor/business/onboarding/wizard", (req) => {
      expect(req.body.categoryId).to.equal("photo");
      expect(req.body.province).to.equal("Uva Province");
      expect(req.body.district).to.equal("Badulla");
      expect(req.body.profileSettings.categoryIds).to.deep.equal([
        "photo",
        "video",
      ]);
      expect(req.body.profileSettings.customCategoryRequests).to.deep.equal([
        "Drone filming",
      ]);
      expect(req.body.profileSettings.vendorCardCover).to.deep.equal({ mode: "fill", x: 50, y: 50, zoom: 100 });
      req.reply({ body: { id: "new-vendor" } });
    }).as("application");
    cy.visit("/vendor/onboarding", { onBeforeLoad: auth });
    cy.get('input[name="name"]').type("New Wedding Studio");
    cy.get('input[name="email"]').type("new@example.com");
    cy.get('input[name="phone"]').type("0771234567");
    cy.contains("button", "Next").click();
    cy.contains("label", /^Photography$/).find("input").check();
    cy.contains('label:has(input[type="checkbox"])', "Videography")
      .find('input[type="checkbox"]')
      .check();
    cy.contains("button", "Can’t find your category?").click();
    cy.contains("label", "Custom category")
      .parent()
      .find("input")
      .type("Drone filming");
    cy.contains("button", "Add category").click();
    cy.contains("button", "Next").click();
    cy.get('label[for="onboarding-province"]').should("contain.text", "Province");
    cy.get("#onboarding-province option").should("have.length", 10);
    cy.get("#onboarding-province").select("Uva Province");
    cy.get("#onboarding-district").select("Badulla");
    cy.contains("button", "Next").click();
    cy.contains("button", "Back").click();
    cy.get("#onboarding-province").should("have.value", "Uva Province");
    cy.contains("button", "Next").click();
    cy.get("#onboarding-cover-image").selectFile("public/images/brand/nakathata-logo.jpg", { force: true });
    cy.contains("button", "Fit full image").should("have.attr", "aria-pressed", "true");
    cy.contains("button", "Fill the frame").click();
    cy.contains("button", "Next").click();
    cy.contains("Custom categories requested").should("be.visible");
    cy.contains("Drone filming").should("be.visible");
    cy.contains("button", "Submit Application").click();
    cy.wait("@application");
  });
  it("displays both services on one business profile", () => {
    cy.intercept("GET", "**/discovery/vendors/vendor-test", {
      body: { ...original, categoryIds: ["photo", "video"], categories },
    });
    cy.visit("/business/vendor-test");
    cy.get('[aria-label="Business categories"]')
      .should("contain.text", "Photography")
      .and("contain.text", "Videography");
    cy.get("h1").should("have.length", 1).and("contain.text", original.name);
  });
  it("shows one result with both service labels under either category", () => {
    cy.intercept("GET", "**/discovery/search*", (req) => {
      expect(["photo", "video"]).to.include(
        new URL(req.url).searchParams.get("categoryId"),
      );
      req.reply({
        body: {
          data: [
            {
              ...original,
              categories,
              startingPrice: 0,
              rating: 0,
              reviewCount: 0,
              isVerified: false,
            },
          ],
          meta: { total: 1, page: 1, totalPages: 1 },
        },
      });
    });
    for (const id of ["photo", "video"]) {
      cy.visit(`/search?categoryId=${id}`);
      cy.contains("h3", original.name).should("have.length", 1);
      cy.get('[data-testid="marketplace-vendor-categories"]')
        .should("be.visible")
        .and("contain.text", "Photography")
        .and("contain.text", "+1")
        .and("contain.text", "Also offers Videography");
    }
  });
});
