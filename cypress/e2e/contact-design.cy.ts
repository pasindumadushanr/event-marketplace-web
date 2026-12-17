describe("Contact page", () => {
  it("keeps direct contacts and the message form usable at small widths", () => {
    cy.intercept("GET", "https://www.google.com/recaptcha/api.js*", {
      headers: { "content-type": "application/javascript" },
      body: "window.grecaptcha={ready: cb=>cb(),execute:()=>Promise.resolve('test-token')}",
    });
    cy.intercept("POST", "**/contact", {body: {success: true}}).as("send");
    cy.viewport(1200, 840);
    cy.visit("/contact");
    cy.get('main a[href^="https://wa.me/"]').should("be.visible");
    cy.get('main a[href^="mailto:"]').should("have.length",2);
    cy.get('main a[href="/faq"]').should("exist");
    cy.screenshot("desktop",{capture:"viewport",overwrite:true});
    for (const width of [1024,768,320,390]) {
      cy.viewport(width,844);
      cy.document().should(doc => expect(doc.documentElement.scrollWidth).to.be.at.most(width));
    }
    cy.screenshot("mobile",{capture:"viewport",overwrite:true});
    cy.contains("Write to us").click();
    cy.location("hash").should("eq","#contact-form");
    cy.contains("button","Send Message").click();
    cy.get("#name-error").should("be.visible");
    cy.get("#name").type("Test Customer");
    cy.get("#email").type("test@example.com");
    cy.get("#subject").type("Vendor help");
    cy.get("#message").type("Please help me with my profile.");
    cy.contains("button","Send Message").click();
    cy.wait("@send").its("request.body.subject").should("eq","Vendor help");
    cy.contains("Thanks for reaching out!").should("be.visible");
    cy.get("#email").should("have.value","");
  });
});
