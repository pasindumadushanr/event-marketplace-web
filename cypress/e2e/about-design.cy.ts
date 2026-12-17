describe("About page", () => {
  it("keeps About discovery links and uses different wedding ornaments", () => {
    cy.visit("/about");
    cy.get('[aria-label="Breadcrumb"] [aria-current="page"]').should("contain", "About Us");
    cy.get("main header h1").should("have.text", "About Nakathata.lk");
    cy.get("main header a")
      .first()
      .should("have.attr", "href", "/search");
    cy.get("main header a")
      .last()
      .should("have.attr", "href", "/vendor/register");
    cy.get('[aria-label="Our story"] [data-motif="rings"]').should("exist");
    cy.get('[aria-label="Our values"] [data-motif="ribbon"]').should("exist");
    for (const width of [1440, 1024, 768, 390, 320]) {
      cy.viewport(width, 844);
      cy.get<HTMLImageElement>("main header picture img").should(([img]) => {
        expect(img.currentSrc).to.include(width <= 740 ? "about-mobile.webp" : "about-desktop.webp");
        expect(img.naturalWidth).to.be.greaterThan(0);
      });
      cy.document().should(doc => expect(doc.documentElement.scrollWidth).to.be.at.most(width));
      if ([1440,768,390].includes(width)) cy.screenshot("about-" + width, {capture:"viewport",overwrite:true});
    }
    cy.contains("summary", "Direct Contact").click();
    cy.contains("Find a service, then contact the vendor").should("be.visible");
  });
});
