import { DEFAULT_PLATFORM } from "../../src/lib/platform-settings";
const vendor = {
  id: "simple-vendor",
  name: "Walasmulla Wedding Studio",
  city: "Walasmulla",
  category: { name: "Photography" },
  coverImage: "/images/brand/nakathata-logo.jpg",
  logo: "/images/brand/nakathata-logo.jpg",
};
describe("Simple customer-first homepage", () => {
  beforeEach(() => {
    cy.on("window:before:load", (win) => {
      win.sessionStorage.setItem("nakathata_prelaunch_dismissed", "true");
    });
    cy.intercept("GET", "**/admin/cms/public/platform-settings", {
      body: { ...DEFAULT_PLATFORM, analytics: { googleAnalyticsId: "" } },
    });
    cy.intercept("GET", "**/admin/cms/public/settings/*", { body: {} });
    cy.intercept("GET", "**/discovery/search*", {
      body: { data: [vendor], meta: { total: 1, page: 1, totalPages: 1 } },
    });
    cy.intercept("GET", "**/business-categories", { body: [] });
    cy.intercept("GET", "**/discovery/packages*", { body: [] });
  });
  it("shows only four main sections and removes the unwanted sections", () => {
    cy.visit("/");
    cy.contains("h1", "Find wedding vendors").should("be.visible");
    cy.get("main > section").should("have.length", 4);
    cy.get("main")
      .should("not.contain", "How It Works")
      .and("not.contain", "Browse by Location")
      .and("not.contain", "Book Securely");
    cy.get("main #packages, #home-search-query, .home-wedding-section").should(
      "not.exist",
    );
    cy.get('#categories a[href*="categorySlug="]').should("have.length", 6);
    cy.get('a[href="/business/simple-vendor"]').should("contain", vendor.name);
    cy.contains("a", "List your business").should(
      "have.attr",
      "href",
      "/vendor/register",
    );
    cy.get("footer").should("be.visible");
    cy.screenshot("simple-homepage-desktop", { capture: "viewport" });
  });
  it("shows readable category badges below the unobstructed vendor photo", () => {
    cy.viewport(320, 844);
    cy.intercept("GET", "**/discovery/search*", {
      body: {
        data: [
          {
            ...vendor,
            category: { name: "Wedding & Event Planners" },
            categories: [
              { id: "planner", name: "Wedding & Event Planners" },
              { id: "video", name: "Videographers" },
            ],
          },
          { ...vendor, id: "without-cover", name: "Studio Two", coverImage: "" },
        ],
      },
    });
    cy.visit("/");
    cy.get('a[href="/business/simple-vendor"]').within(() => {
      cy.get('[data-testid="marketplace-vendor-categories"]')
        .should("be.visible")
        .and("contain.text", "Wedding & Event Planners")
        .and("contain.text", "+1")
        .and("contain.text", "Videographers");
      cy.get('[data-testid="marketplace-vendor-cover"]').should(($cover) => {
        const cover = $cover[0];
        const category = cover.parentElement!.querySelector('[data-testid="marketplace-vendor-categories"]')!;
        expect(cover.contains(category)).to.be.false;
        expect(category.getBoundingClientRect().top).to.be.at.least(cover.getBoundingClientRect().bottom);
      });
      cy.contains("h3", vendor.name).should("be.visible");
    });
    cy.get('a[href="/business/without-cover"] [data-testid="marketplace-vendor-categories"]')
      .should("be.visible").and("contain.text", "Photography");
    cy.document().then((doc) => expect(doc.documentElement.scrollWidth).to.be.at.most(320));
  });
  it("keeps a lone vendor compact on desktop and easy to tap on mobile", () => {
    cy.viewport(1280, 900);
    cy.visit("/");
    const grid = '[data-testid="homepage-vendor-grid"]';
    const cover = '[data-testid="marketplace-vendor-cover"]';
    const details = '[data-testid="marketplace-vendor-details"]';
    const action = '[data-testid="marketplace-vendor-profile-action"]';
    cy.get(grid).children().should("have.length", 1).and(($cards) => {
      const card = $cards[0];
      const bounds = card.getBoundingClientRect();
      const image = card.querySelector(cover)!.getBoundingClientRect();
      const body = card.querySelector(details)!.getBoundingClientRect();
      const button = card.querySelector(action)!.getBoundingClientRect();
      expect(bounds.width).to.be.lessThan(card.parentElement!.getBoundingClientRect().width / 4);
      expect(image.width).to.be.greaterThan(bounds.width * 0.9);
      expect(image.height / image.width).to.be.closeTo(0.8, 0.01);
      expect(body.top).to.be.at.least(image.bottom);
      expect(button.height).to.be.at.least(44);
    });
    cy.viewport(390, 844);
    cy.get(grid).should(($grid) => {
      const image = $grid[0].querySelector(cover)!.getBoundingClientRect();
      const body = $grid[0].querySelector(details)!.getBoundingClientRect();
      const title = $grid[0].querySelector("h3")!.getBoundingClientRect();
      const button = $grid[0].querySelector(action)!.getBoundingClientRect();
      expect(body.top).to.be.at.least(image.bottom);
      expect($grid[0].firstElementChild!.getBoundingClientRect().width).to.be.closeTo($grid[0].getBoundingClientRect().width, 1);
      expect(image.height / image.width).to.be.closeTo(0.8, 0.01);
      expect(button.top).to.be.greaterThan(title.bottom);
      expect(button.width).to.be.greaterThan(body.width * 0.8);
    });
  });
  it("uses the same vendor card on the homepage and Find Vendors", () => {
    cy.viewport(390, 844);
    const card = () => cy.get('[data-testid="vendor-card"]').filter(':has(a[href="/business/simple-vendor"])');
    const cardLayout = ($card: JQuery<HTMLElement>) => Array.from(
      $card[0].querySelectorAll('[data-testid^="marketplace-vendor-"]'),
      (part) => [part.getAttribute("data-testid"), part.className, part.textContent?.trim()],
    );
    cy.visit("/");
    card().then(($homeCard) => {
      const expected = cardLayout($homeCard);
      cy.visit("/search");
      card().should(($searchCard) => {
        expect(cardLayout($searchCard)).to.deep.equal(expected);
      });
      card().find('[data-testid="marketplace-vendor-logo"] img').should("have.attr", "src", vendor.logo);
      card().find('a[href^="https://wa.me"]').should("not.exist");
    });
  });
  it("shows full photos by default and the same saved framing on both listings", () => {
    cy.intercept("GET", "**/discovery/search*", { body: { data: [
      vendor,
      { ...vendor, id: "framed-vendor", vendorCardCover: { mode: "fill", x: 20, y: 80, zoom: 150 } },
    ], meta: { total: 2, page: 1, totalPages: 1 } } });
    for (const route of ["/", "/search"]) {
      cy.visit(route);
      const image = (id: string) => cy.get(`a[href="/business/${id}"] [data-testid="marketplace-vendor-cover"] img`);
      image("simple-vendor").should("have.css", "object-fit", "contain");
      image("framed-vendor").should(($image) => {
        const style = ($image[0] as HTMLImageElement).style;
        expect(style.objectFit).to.equal("cover");
        expect(style.objectPosition).to.equal("20% 80%");
        expect(style.transform).to.equal("scale(1.5)");
      });
    }
  });
  it("fits four vendors on wide desktop and three on smaller desktop", () => {
      cy.viewport(1440, 900);
      cy.intercept("GET", "**/discovery/search*limit=4", {
        body: { data: Array.from({ length: 4 }, (_, index) => ({
          ...vendor, id: `vendor-${index}`, name: `Wedding Studio ${index + 1}`,
        })) },
      });
      cy.visit("/");
      const cardsInGrid = () => cy.get('[data-testid="homepage-vendor-grid"]').children();
      cardsInGrid().should("have.length", 4).and(($cards) => {
        const bounds = $cards[0].parentElement!.getBoundingClientRect();
        const cards = [...$cards].map((card) => card.getBoundingClientRect());
        expect(cards[0].left).to.be.closeTo(bounds.left, 1);
        expect(cards[3].right).to.be.closeTo(bounds.right, 1);
        for (const card of cards) {
          expect(card.top).to.be.closeTo(cards[0].top, 1);
          expect(card.width).to.be.closeTo(cards[0].width, 1);
        }
      });
      cy.viewport(1024, 900);
      cardsInGrid().should(($cards) => {
        const cards = [...$cards].map((card) => card.getBoundingClientRect());
        expect(cards[2].top).to.be.closeTo(cards[0].top, 1);
        expect(cards[3].top).to.be.greaterThan(cards[0].bottom);
        expect(cards[3].left).to.be.closeTo(cards[0].left, 1);
      });
  });
  it("searches by service and custom town with no location permission", () => {
    const geolocation = cy.stub().as("locationPermission");
    cy.visit("/", {
      onBeforeLoad(win) {
        Object.defineProperty(win.navigator, "geolocation", {
          configurable: true,
          value: { getCurrentPosition: geolocation },
        });
      },
    });
    cy.get("#simple-service").type("p");
    cy.get('[role="option"]').should("have.length", 1);
    cy.contains('[role="option"]', "Photography & Video").click();
    cy.get("#simple-service").should("have.value", "Photography & Video");
    cy.get("#simple-location").type("  Walasmulla  ");
    cy.get("#simple-location").type("{enter}");
    cy.location("pathname").should("eq", "/search");
    cy.location("search")
      .should("contain", "categorySlug=photography-media")
      .and("contain", "city=Walasmulla")
      .and("not.contain", "q=");
    cy.get('input[aria-label="Town or city"]').should(
      "have.value",
      "Walasmulla",
    );
    cy.contains(vendor.name).should("be.visible");
    cy.get("@locationPermission").should("not.have.been.called");
  });
  it("allows browsing all vendors and a district without forcing a keyword", () => {
    cy.visit("/");
    cy.get("#simple-location").type("Matara");
    cy.contains('button[type="submit"]', "Find Vendors").click();
    cy.location("search").should("eq", "?city=Matara");
    cy.visit("/");
    cy.contains('button[type="submit"]', "Find Vendors").click();
    cy.location("pathname").should("eq", "/search");
    cy.location("search").should("eq", "");
  });
  it("searches by an arbitrary typed keyword and town on mobile", () => {
    cy.viewport(390, 844);
    cy.intercept("GET", "**/discovery/search*", (req) => {
      if (req.query.q) req.alias = "keywordSearch";
      req.reply({ body: { data: [vendor], meta: { total: 1 } } });
    });
    cy.visit("/");
    cy.get("#simple-service").type("Bridal makeup");
    cy.contains("No matching categories. Press Enter to search by keyword.").should("be.visible");
    cy.get("#simple-location").type("Matara");
    cy.get("#simple-service").should("have.value", "Bridal makeup");
    cy.contains('button[type="submit"]', "Find Vendors").click();
    cy.location("pathname").should("eq", "/search");
    cy.location("search").then((query) => {
      const params = new URLSearchParams(query);
      expect(params.get("q")).to.equal("Bridal makeup");
      expect(params.get("city")).to.equal("Matara");
      expect(params.has("categorySlug")).to.equal(false);
    });
    cy.get('input[aria-label="Keyword"]').should("have.value", "Bridal makeup");
    cy.wait("@keywordSearch").its("request.query").should("include", {
      q: "Bridal makeup", city: "Matara",
    });
    cy.contains("h1", 'Results for "Bridal makeup"').should("be.visible");
  });
  it("uses a typed keyword instead of the old category after the input is edited", () => {
    cy.visit("/");
    cy.get("#simple-service").type("Photo");
    cy.contains('[role="option"]', "Photography & Video").click();
    cy.get("#simple-service").should("have.value", "Photography & Video");
    cy.get("#simple-service").clear().type("Photo{enter}");
    cy.location("pathname").should("eq", "/search");
    cy.location("search").should("eq", "?q=Photo");
  });
  it("supports letter matching, empty results and keyboard selection", () => {
    cy.viewport(320, 844);
    cy.visit("/");
    cy.get("#simple-service").type("zzz");
    cy.contains("No matching categories").should("be.visible");
    cy.get("#simple-service").clear().type("P");
    cy.get('[role="option"]').should("have.length", 1);
    cy.get("#simple-service").type("{downarrow}{enter}");
    cy.get("#simple-service").should("have.value", "Photography & Video");
    cy.location("pathname").should("eq", "/");
    cy.contains('button[type="submit"]', "Find Vendors").click();
    cy.location("search").should("eq", "?categorySlug=photography-media");
  });
  it("omits the uploaded hero banner but keeps category images and navigation", () => {
    cy.intercept("GET", "**/admin/cms/public/settings/SITE_MEDIA", {
      body: {
        heroImage: "/images/brand/nakathata-logo.jpg",
        categoryImages: {
          "hair-beauty-grooming": "/images/brand/favicon-96.png",
        },
      },
    });
    cy.visit("/");
    cy.get('section[aria-labelledby="simple-hero-title"] canvas').should("exist");
    cy.get('img[alt="A beautifully arranged wedding celebration"]').should("not.exist");
    cy.get('#categories a[href*="hair-beauty-grooming"] img').should(
      "have.attr",
      "src",
      "/images/brand/favicon-96.png",
    );
    cy.contains("#categories a", "Salons & makeup").click();
    cy.location("search").should(
      "contain",
      "categorySlug=hair-beauty-grooming",
    );
  });
  it("shows a retry on vendor failures rather than a false empty result", () => {
    cy.intercept("GET", "**/discovery/search*", { statusCode: 500 });
    cy.visit("/");
    cy.get('[role="alert"]').should("contain", "load vendors");
    cy.intercept("GET", "**/discovery/search*", { body: { data: [vendor] } });
    cy.contains("button", "Try again").click();
    cy.get('a[href="/business/simple-vendor"]').should("exist");
  });
  it("has no horizontal overflow on narrow phones and keeps search usable", () => {
    for (const width of [320, 390]) {
      cy.viewport(width, 844);
      cy.visit("/");
      cy.document().then((doc) =>
        expect(doc.documentElement.scrollWidth).to.be.at.most(width),
      );
      cy.get('form[aria-label="Find wedding vendors"] button').should(
        "be.visible",
      );
      cy.get("#simple-location").should("have.css", "font-size", "16px");
      cy.get('button[aria-label="Open navigation menu"]').click();
      cy.contains("#mobile-navigation a", "Find Vendors").should("be.visible");
      cy.get('button[aria-label="Close navigation menu"]').click();
    }
    cy.screenshot("simple-homepage-mobile", { capture: "viewport" });
  });
  it("preserves the previous layout for comparison and keeps packages reachable", () => {
    cy.visit("/home-classic");
    cy.get(".home-wedding-section").should("have.length", 7);
    cy.get('meta[name="robots"]')
      .should("have.attr", "content")
      .and("contain", "noindex");
    cy.visit("/");
    cy.get('footer a[href="/packages"]').click();
    cy.location("pathname").should("eq", "/packages");
    cy.contains("h2", "Exclusive Packages").should("exist");
  });
});
