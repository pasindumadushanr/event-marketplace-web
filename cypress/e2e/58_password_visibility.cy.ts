describe("Password visibility on login and registration", () => {
  for (const [path, autocomplete] of [
    ["/login", "current-password"],
    ["/register", "new-password"],
    ["/vendor/login", "current-password"],
    ["/vendor/register", "new-password"],
    ["/admin/login", "current-password"],
    ["/invitation-studio/login", "current-password"],
  ] as const) {
    it(`only reveals the password at the user's request on ${path}`, () => {
      cy.viewport(360, 720);
      cy.visit(path);
      cy.get("#password").should("have.attr", "type", "password");
      cy.get("#password").should("have.attr", "autocomplete", autocomplete);
      cy.get("#password").type("DemoPassword42!", { log: false });
      cy.get("#show-password").should("have.attr", "aria-controls", "password");
      cy.get("#show-password").should("not.be.checked").click();
      cy.get("#password").should("have.attr", "type", "text");
      cy.get("#password").should("have.value", "DemoPassword42!");
      cy.get("#show-password").click().should("not.be.checked");
      cy.get("#password").should("have.attr", "type", "password");
      cy.get("#password").should("have.value", "DemoPassword42!");
    });
  }

  it("submits the original login data without including the checkbox", () => {
    cy.intercept("POST", "**/auth/login", (req) => {
      expect(req.body).to.deep.equal({ email: "test@example.com", password: "DemoPassword42!" });
      req.reply({ statusCode: 401, body: { message: "Invalid credentials" } });
    }).as("login");
    cy.visit("/login");
    cy.get("#email").type("test@example.com");
    cy.get("#password").type("DemoPassword42!", { log: false });
    cy.contains("label", "Show password").click();
    cy.get("#password").should("have.attr", "type", "text");
    cy.contains("button", /^Sign in$/i).click();
    cy.wait("@login");
  });

  it("translates the checkbox when switching languages on registration", () => {
    cy.visit("/register");
    cy.contains("button", "සිංහල").click();
    cy.contains("label", "මුරපදය පෙන්වන්න").should("be.visible");
    cy.contains("button", "தமிழ்").click();
    cy.contains("label", "கடவுச்சொல்லைக் காட்டு").should("be.visible");
  });
});
