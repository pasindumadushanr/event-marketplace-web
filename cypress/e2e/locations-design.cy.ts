describe("Locations directory", () => {
  it("filters districts and opens the matching map panel", () => {
    cy.viewport(1200,820);
    cy.visit("/locations");
    cy.get("main article").should("have.length",25);
    for(const width of [1200,1024,768,390,320]){
      cy.viewport(width,844);
      cy.get<HTMLImageElement>("main header picture img").should(([img]) => {
        expect(img.currentSrc).to.include(width <= 700 ? "map-mobile.webp" : "map-hero.webp");
        expect(img.naturalWidth).to.be.greaterThan(0);
      });
      if(width===1200) cy.screenshot("desktop",{capture:"viewport",overwrite:true});
      cy.document().should(doc=>expect(doc.documentElement.scrollWidth).to.be.at.most(width));
      if(width===390) cy.screenshot("mobile",{capture:"viewport",overwrite:true});
    }
    cy.contains("button","Northern").click();
    cy.get("main article").should("have.length",5);
    cy.get("#district-search").type("Ella");
    cy.contains("No matching districts").should("be.visible");
    cy.contains("Reset filters").click();
    cy.get("#district-search").type("Galle Fort");
    cy.get("main article").should("have.length",1).and("contain","Galle Fort");
    cy.get('article a[href="/locations/galle"]').should("exist");
    cy.get('button[aria-label="Show Galle on map"]').click();
    cy.get("#location-map h3").should("contain","Galle");
    cy.contains("#location-map a","Galle Fort").should("have.attr","href","/search?city=Galle%20Fort");
    cy.get(".leaflet-container").should("be.visible");
  });
});
