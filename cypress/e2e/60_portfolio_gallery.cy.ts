export {};

const profile = {
  id: "portfolio-test",
  name: "Wedding Studio",
  status: "ACTIVE",
  vendorStatus: "APPROVED",
  categoryId: "photo",
  category: { id: "photo", name: "Photographers" },
  profileSettings: {},
  packages: [],
  reviews: [],
  galleries: [
    { id: "portrait", type: "IMAGE", url: "/test-media/portfolio-portrait.svg" },
    { id: "landscape", type: "IMAGE", url: "/test-media/portfolio-landscape.svg" },
    { id: "video", type: "VIDEO", url: "/test-media/portfolio.mp4" },
  ],
};

function visitPortfolio() {
  cy.intercept("GET", "**/discovery/vendors/portfolio-test", { body: profile });
  for (const [aspect, width, height] of [
    ["portrait", 240, 700], ["landscape", 700, 240],
  ] as const) {
    cy.intercept("GET", `**/test-media/portfolio-${aspect}.svg`, {
      headers: { "Content-Type": "image/svg+xml" },
      body: `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="100%" height="100%" fill="#325849"/><circle cx="20" cy="20" r="12" fill="#f6c177"/></svg>`,
    });
  }
  cy.intercept("GET", "**/test-media/portfolio.mp4", { statusCode: 404 });
  cy.visit("/business/portfolio-test");
}

describe("Vendor portfolio viewer", () => {
  it("shows full portrait and landscape images on a narrow phone and opens them in a fitted viewer", () => {
    cy.viewport(320, 680);
    visitPortfolio();
    const gallery = 'section[aria-label="Portfolio gallery"]';
    cy.get(`${gallery} button[aria-label="Open Portfolio photo 1"]`).as("photo");
    cy.get("@photo").find("img").should("have.css", "object-fit", "contain");
    cy.get("@photo").click();
    cy.get('[role="dialog"]').should("be.visible").and(($dialog) => {
      const rect = $dialog[0].getBoundingClientRect();
      expect(rect.left).to.be.at.least(0);
      expect(rect.top).to.be.at.least(0);
      expect(rect.right).to.be.at.most(320);
      expect(rect.bottom).to.be.at.most(680);
    }).within(() => {
      cy.contains("1 of 3").should("be.visible");
      cy.get('img[alt="Portfolio photo 1"]').should("have.css", "object-fit", "contain")
        .and(($image) => expect(($image[0] as HTMLImageElement).naturalHeight).to.equal(700));
      cy.get('button[aria-label="Next gallery item"]').click();
      cy.get('img[alt="Portfolio photo 2"]').should("have.css", "object-fit", "contain")
        .and(($image) => expect(($image[0] as HTMLImageElement).naturalWidth).to.equal(700));
      cy.contains("2 of 3").should("be.visible");
      cy.get('button[aria-label="Close portfolio viewer"]').click();
    });
    cy.get('[role="dialog"]').should("not.exist");
    cy.get("@photo").should("be.focused");
  });

  it("supports keyboard navigation and keeps video controls inside the viewer", () => {
    cy.viewport(1440, 900);
    visitPortfolio();
    cy.get('button[aria-label="Open Portfolio photo 1"]').click();
    cy.get('button[aria-label="Close portfolio viewer"]').should("be.focused");
    cy.press(Cypress.Keyboard.Keys.RIGHT);
    cy.get('[role="dialog"] img[alt="Portfolio photo 2"]').should("be.visible");
    cy.press(Cypress.Keyboard.Keys.RIGHT);
    cy.get('[role="dialog"] video[controls]').should("have.attr", "src", "/test-media/portfolio.mp4");
    cy.get('button[aria-label="Previous gallery item"]').click();
    cy.get('[role="dialog"] video').should("not.exist");
    cy.press(Cypress.Keyboard.Keys.ESC);
    cy.get('[role="dialog"]').should("not.exist");
    cy.get('button[aria-label="Open Portfolio photo 1"]').should("be.focused");
  });
});
