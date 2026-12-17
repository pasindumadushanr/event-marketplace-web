describe("Wedding services directory", () => {
  it("keeps category links accessible while filtering and expanding services", () => {
    cy.request("https://event-marketplace-api.onrender.com/business-categories").then(({body})=>{
      cy.intercept("GET","**/business-categories",{body});
    });
    cy.viewport(1220, 820);
    cy.visit("/categories");
    cy.get("main section h2").should("have.length",17);
    cy.get('main section a[href^="/c/"]').should("have.length",166);
    cy.contains("More vendor listings").should("not.exist");
    cy.get('main a[href="/c/hotels-venues"]').should("not.exist");
    cy.screenshot("desktop",{capture:"viewport",overwrite:true});
    cy.contains("button","Show all").click();
    cy.contains("button","Show fewer").click();
    for(const width of [820,390,320]){
      cy.viewport(width,820);
      cy.document().should(doc=>expect(doc.documentElement.scrollWidth).to.be.at.most(width));
    }
    cy.viewport(390,820);
    cy.scrollTo("top");
    cy.screenshot("mobile",{capture:"viewport",overwrite:true});
    cy.get('main input[type="search"]').type("banking");
    cy.contains("a","Banking & Financial Services").should("be.visible").and("have.attr","href").and("include","/c/");
    cy.get('main input[type="search"]').clear().type("zzzzzz");
    cy.contains("button","Clear search").click();
    cy.contains("h2","Venues & Locations").should("be.visible");
  });
});
