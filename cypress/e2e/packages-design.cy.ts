describe("Package directory", () => {
  it("finds packages, sorts quoted prices last and links to the vendor", () => {
    cy.intercept("GET", "**/discovery/packages*", {
      body: [0, 95000, 40000, 60000].map((price, id) => ({
        id, price, name: ["Garden Ceremony","Classic Portraits","Bridal Flowers","Wedding Cake"][id],
        business: { id, name: "Studio " + id, city: id === 1 ? "Kandy" : "Galle", profileSettings: { seo: { slug: "studio-" + id } } },
        features: ["Consultation"],
      })),
    });
    cy.viewport(1280, 800);
    cy.visit("/packages");
    cy.get("main article").should("have.length", 4);
    cy.screenshot("desktop", {capture:"viewport",overwrite:true});
    cy.get("main select").select("low");
    cy.get("main article").first().should("contain","LKR 40,000");
    cy.get("main select").select("high");
    cy.get("main article").last().should("contain","Price on request");
    for (const width of [768, 390, 320]) {
      cy.viewport(width, 844);
      cy.document().should(doc => expect(doc.documentElement.scrollWidth).to.be.at.most(width));
      if (width === 390) cy.screenshot("mobile",{capture:"viewport",overwrite:true});
    }
    cy.get("main input").type("kandy");
    cy.get("main article a").should("have.length",1).and("have.attr","href","/business/studio-1");
    cy.get("main input").type("xyz");
    cy.contains("Clear search").click();
    cy.get("main article").should("have.length",4);
  });
});
