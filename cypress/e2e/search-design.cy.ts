describe("Vendor directory layout", () => {
  it("shows retry without a false zero count and renders responsive results", () => {
    const category = { id: "1", name: "Venues & Locations", slug: "mc001-venues" };
    cy.intercept("GET", "**/business-categories", { body: [category] });
    let offline = true;
    cy.intercept("GET", "**/discovery/search*", req => {
      if (offline) return req.reply({statusCode:503});
      req.reply({body:{data:["Seaside Weddings","Lotus Garden","Hill Country Retreat","Colombo Weddings"].map((name,i)=>({
        id:String(i), name, city:"Colombo", category, rating:4.5, reviewCount:12,
        coverImage:"/images/hero/nakathata-coastal-wedding-v1.png"
      })),meta:{total:4,page:1,totalPages:1}}});
    });
    cy.viewport(1200,850);
    cy.visit("/search");
    cy.contains("Retry search").should("be.visible").then(()=>{offline=false;});
    cy.contains("0 vendors").should("not.exist");
    cy.contains("Retry search").click();
    cy.get('[data-testid="vendor-card"]').should("have.length",4);
    for(const [width, columns] of [[1200,4],[1024,4],[960,3],[820,2],[390,1],[320,1]]){
      cy.viewport(width,820);
      cy.get('[data-testid="vendor-card"]').should(cards => {
        const top = cards[0].getBoundingClientRect().top;
        expect([...cards].filter(card => card.getBoundingClientRect().top === top)).to.have.length(columns);
      });
      if(width===1200) cy.screenshot("directory",{overwrite:true});
      cy.document().should(doc=>expect(doc.documentElement.scrollWidth).to.be.at.most(width));
      cy.contains("Apply Filters").should("be.visible");
      if(width===390) cy.screenshot("mobile",{overwrite:true});
    }
    cy.get("#city").type("Kandy");
    cy.contains("Reset filters").click();
    cy.get("#city").should("have.value","");
  });
});
