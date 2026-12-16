describe("Login welcome", () => {
  function checkGreeting() {
    cy.get<HTMLVideoElement>("main video").should("be.visible").should(([video]) => {
      expect(video.muted).to.equal(true);
      expect(video.playsInline).to.equal(true);
      expect(video.currentTime).to.be.greaterThan(0);
      expect(video.videoWidth).to.equal(540);
    });
  }
  for (const prefix of ["", "/vendor"]) {
    it("supports multilingual sign-up on " + prefix + "/register", () => {
      cy.viewport(1200, 900);
      cy.visit(prefix + "/register");
      checkGreeting();
      cy.get('a[href="' + prefix + '/login"]').should("be.visible");
      cy.get("#show-password").check();
      cy.get("#password").should("have.attr", "type", "text");
      cy.get("#show-password").uncheck();
      if (!prefix) {
        cy.get('input[name="role"]').should("not.exist");
        cy.contains("Account Type").should("not.exist");
      } else {
        cy.get("#phone").should("be.visible");
      }
      cy.screenshot(prefix ? "business" : "personal", {overwrite:true});
      for (const lang of ["si", "ta", "en"]) {
        cy.viewport(320, 740);
        cy.get('button[lang="' + lang + '"]').click();
        cy.get("main").should("have.attr", "lang", lang);
        cy.document().should(doc => expect(doc.documentElement.scrollWidth).to.be.at.most(320));
      }
      cy.get("form button[type=submit]").click();
      cy.get("form p.text-red-500").should("be.visible");
      cy.intercept("POST", "**/auth/register", { statusCode: 409 }).as("signup");
      cy.get("#firstName").type("Test");
      cy.get("#lastName").type("User");
      cy.get("#email").type("test@example.com");
      if (prefix) cy.get("#phone").type("0771234567");
      cy.get("#password").type("example-password");
      cy.get("form button[type=submit]").click();
      cy.wait("@signup").its("request.body.role").should("eq", prefix ? "VENDOR" : "CUSTOMER");
    });

    it("keeps the form accessible on " + prefix + "/login", () => {
      cy.viewport(1200, 780);
      cy.visit(prefix + "/login");
      checkGreeting();
      cy.get('a[href="'+prefix+'/register"]').should("be.visible");
      cy.get('a[href^="/forgot-password"]').should("be.visible");
      cy.get("#show-password").check();
      cy.get("#password").should("have.attr", "type", "text");
      cy.get("#show-password").uncheck();
      cy.get("#password").should("have.attr", "type", "password");
      const role = prefix ? "vendor" : "customer";
      cy.screenshot(role, {overwrite:true});
      for (const width of [768,390,320]) {
        cy.viewport(width, 800);
        cy.get("form button").should("be.visible");
        cy.document().should(doc => expect(doc.documentElement.scrollWidth).to.be.at.most(width));
        cy.screenshot(role + width, {overwrite:true});
      }
    });
  }
});
