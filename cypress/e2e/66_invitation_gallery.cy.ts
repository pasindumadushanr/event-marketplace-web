describe("Invitation gallery", () => {
  for (const width of [1280, 375]) {
    it("compares designs at " + width, () => {
      cy.viewport(width, 820);
      cy.intercept("GET", "**/public/invitations/catalogue", { body: {orderPhone:"94771234567"} });
      cy.visit("/invitation-templates");
      cy.get("main article").first().find("a[href*='wa.me']").should("exist");
      cy.document().its("documentElement.scrollWidth").should("be.lte",width);
      cy.screenshot("gallery-"+width,{capture:"viewport",overwrite:true});
      cy.contains("button","Classic").click();
      cy.get("main article").should("have.length",5);
      cy.contains("button","Sinhala").click();
      cy.contains("main h2","මංගල ඇරයුම").should("exist");
      cy.contains("button","English").click();
      cy.contains("main h2","Rose & Gold").closest("article").within(()=>{
        cy.get("summary").click();
        cy.contains("p","envelope").should("be.visible");
        cy.contains("a","View demo").should("have.attr","href","/invitation-templates/w10");
      });
    });
  }
});
