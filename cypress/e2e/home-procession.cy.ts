describe("Wedding procession", () => {
  it("keeps the gold directory, services and footer usable on narrow and wide screens", () => {
    cy.intercept("GET", "**/discovery/search*", { body: { data: Array.from({length: 4}, (_, i) => ({
      id: "sample-" + i, name: "Sample wedding photography studio " + i, city: "Kandy",
      category: { name: "Photography" },
    })) } });
    cy.visit("/home-v2?entrance=torana&background=gold");
    cy.get("#categories a[href*='categorySlug']").should("have.length", 6);
    cy.get('[data-testid="vendor-card"]').should("exist");
    cy.contains("List your business").should("have.attr", "href", "/vendor/register");
    cy.get('footer[data-gold] nav').should("have.length", 3);
    cy.get('footer[data-gold] a[href="/privacy"]').should("be.visible");
    for (const width of [320, 390, 1280]) {
      cy.viewport(width, 850);
      cy.document().then(doc => expect(doc.documentElement.scrollWidth).to.be.at.most(width));
      if (width === 320) continue;
      for (const id of ["#categories", '[aria-labelledby="simple-vendor-invitation"]', "footer[data-gold]"]) {
        cy.get(id).scrollIntoView({offset:{top:-85,left:0}});
        cy.wait(400);
        cy.screenshot("lower-" + width + "-" + id.slice(0, 3).replace(/\W/g, "x"), {capture:"viewport",overwrite:true});
      }
    }
  });
  it("keeps the optional torana on the right of the preview only", () => {
    cy.visit("/home-v2?entrance=torana&background=gold");
    cy.get('section[aria-labelledby="simple-hero-title"]').should("have.css", "background-image").and("include", "radial-gradient");
    cy.get("canvas").parent().parent().as("stage");
    cy.get("@stage").find('[class*="home-torana"]').should("be.visible");
    cy.get("canvas").parent().should("have.css", "mix-blend-mode", "normal");
    cy.get<HTMLCanvasElement>("canvas").should(c => {
      const ctx = c[0].getContext("2d")!;
      // The pillar must show through paper, but not through the procession.
      expect(ctx.getImageData(1465, 40, 1, 1).data[3]).to.equal(0);
      const strip = ctx.getImageData(1465, 370, 1, 110).data;
      expect(strip.some((value, i) => i % 4 === 3 && value === 255)).to.equal(true);
    });
    for (const width of [390, 1366]) {
      cy.viewport(width, 844);
      cy.scrollTo("top");
      cy.screenshot("gold-hero-" + width, { capture: "viewport", overwrite: true });
      cy.get("@stage").scrollIntoView({ offset: { top: -135, left: 0 } });
      cy.wait(800);
      cy.screenshot("torana-" + width, { capture: "viewport", overwrite: true });
    }
  });
  it("walks, pauses and resumes without blocking search or navigation", () => {
    for (const [width, height] of [[390,844],[1366,850]]) {
      cy.viewport(width, height);
      cy.visit("/home-v2");
      cy.get('[class*="home-torana"]').should("not.exist");
      cy.get<HTMLCanvasElement>("canvas").should("be.visible").should(c => {
        expect(c[0].getContext("2d")!.getImageData(573, 88, 1, 1).data[3]).to.equal(255);
      });
      const snapshot = () => cy.get<HTMLCanvasElement>("canvas").then(c => c[0].toDataURL().length);
      snapshot().then(before => {
        cy.wait(450);
        snapshot().should("not.equal", before);
      });
      cy.screenshot("march-" + width, { capture: "viewport", overwrite: true });
      cy.get("canvas").parent().parent().then(stage => {
        cy.get('form[aria-label="Find wedding vendors"]').should(form => {
          expect(stage.width()).to.be.closeTo(form.outerWidth()!, 1);
        });
      });
      cy.get("canvas").parent().parent().scrollIntoView({ offset: { top: -140, left: 0 } });
      cy.screenshot("pillars-" + width, { capture: "viewport", overwrite: true });
      cy.get('[aria-label="Pause wedding procession"]').click();
      cy.wait(200);
      snapshot().then(before => {
        cy.wait(250);
        snapshot().should("equal", before);
      });
      cy.get('[aria-label="Play wedding procession"]').click();
      if (width < 1280) {
        cy.get('[aria-label="Open navigation menu"]').click();
        cy.contains("#mobile-navigation a", "Find Vendors").should("be.visible");
        cy.get('[aria-label="Close navigation menu"]').click();
      } else {
        cy.get('[aria-label="Open navigation menu"]').should("not.be.visible");
        for (const name of ["Home", "Find Vendors", "Services", "Locations", "Packages", "About", "Contact", "Become a Vendor", "Login"]) {
          cy.contains('nav[aria-label="Main navigation"] a', name).should("be.visible");
        }
      }
      cy.get("#simple-location").type("Kandy");
      cy.get("#simple-service").type("bridal");
      cy.get('form[aria-label="Find wedding vendors"]').submit();
      cy.location("search").should("include", "q=bridal&city=Kandy");
    }
  });
});
