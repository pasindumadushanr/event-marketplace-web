describe("W10 Rose & Gold", () => {
  function checkCardEdges() {
    cy.contains('[data-wedding-theme="W10"] button', "Wedding details").parent().should(($frame) => {
      const film = $frame[0].getBoundingClientRect();
      const paper = $frame.closest('[data-wedding-theme="W10"]').find("article")[0].getBoundingClientRect();
      expect(film.width, "visible film").to.be.greaterThan(0);
      expect(paper.left, "left edge of details").to.be.closeTo(film.left, 1);
      expect(paper.right, "right edge of details").to.be.closeTo(film.right, 1);
      expect(paper.top, "no gap after film").to.be.closeTo(film.bottom, 1);
    });
  }

  it("opens the envelope, shows the personalised scenes and lets guests skip to the details", () => {
    cy.viewport(320, 568);
    cy.visit("/invitation-templates/w10");
    cy.get("video").should("have.attr", "poster", "/invitation-assets/w10/cover.webp");
    cy.get("video").should("have.attr", "src", "/invitation-assets/w10/envelope.mp4");
    cy.screenshot("w10-envelope", { capture: "viewport" });
    cy.contains("button", "Open invitation").should("be.visible").click();
    cy.get('[data-stage="opening"]').should("exist");
    cy.contains("button", "Skip intro").click();
    cy.contains("article p", "The wedding of").should("be.visible");
    cy.contains("h1", "Anjali & Kavindu").should("be.visible");
    cy.get('[data-wedding-theme="W10"]').invoke("text").should("not.match", /\p{Script=Arabic}|Nikah/iu);
    cy.get("article").should("be.focused");
    checkCardEdges();
    cy.get("article").screenshot("w10-floral-mobile", { overwrite: true });
    cy.get("article time").should("contain.text", "31 October 2027").and("contain.text", "7:00");
    cy.contains("a", "Get directions").should("have.attr", "href").and("include", "Kingsbury");
    cy.contains("button", "Try RSVP").click();
    cy.get('[role="status"]').should("contain.text", "does not send a message");
    cy.document().its("documentElement.scrollWidth").should("be.lte", 320);
    cy.viewport(390, 844);
    checkCardEdges();
    cy.viewport(540, 690);
    checkCardEdges();
    cy.contains("button", "Wedding details").scrollIntoView({ offset: { top: -250, left: 0 } });
    cy.screenshot("w10-alignment", { capture: "viewport", overwrite: true });
    cy.viewport(1280, 800);
    checkCardEdges();
    cy.viewport(320, 568);
    cy.contains("button", "View envelope again").click();
    cy.contains("button", "Open invitation").should("be.focused");
    cy.get("article").should("not.exist");
  });

  it("plays through to the ceremony even when video playback is blocked", () => {
    cy.viewport(390, 844);
    cy.visit("/invitation-templates/w10", {
      onBeforeLoad(win) {
        cy.stub(win.HTMLMediaElement.prototype, "play").rejects(new Error("Blocked"));
      },
    });
    cy.contains("button", "Open invitation").click();
    cy.get('[data-stage="oval"]').should("exist");
    cy.contains("p", "Save the Date").parent().should("have.css", "opacity", "1");
    cy.screenshot("w10-oval", { capture: "viewport" });
    cy.get('[data-stage="arch"]').should("exist");
    cy.contains("p", "With love").parent().should("have.css", "opacity", "1");
    cy.screenshot("w10-arch", { capture: "viewport" });
    cy.get('[data-stage="couple"]').should("exist");
    cy.contains("button", "Wedding details").click();
    cy.get("article").should("be.focused");
  });

  it("plays the English envelope and lands on the personalised oval", () => {
    cy.visit("/invitation-templates/w10");
    cy.contains("button", "Open invitation").click();
    cy.get("video").should(($video) => {
      expect(($video[0] as HTMLVideoElement).currentTime).to.be.greaterThan(0);
    });
    cy.get('[data-stage="oval"]').should("exist");
  });

  it("goes straight to the invitation for guests who prefer reduced motion", () => {
    cy.visit("/invitation-templates/w10");
    cy.window().then((win) => {
      const match = win.matchMedia.bind(win);
      cy.stub(win, "matchMedia").callsFake((query: string) =>
        match(query === "(prefers-reduced-motion: reduce)" ? "all" : query));
      cy.spy(win.HTMLMediaElement.prototype, "play").as("play");
    });
    cy.contains("button", "Open invitation").click();
    cy.get("article").should("be.focused");
    cy.get("@play").should("not.have.been.called");
    cy.get("article").screenshot("w10-floral-desktop", { overwrite: true });
  });

  it("wraps long Studio details on a 320px phone and keeps RSVP and replay reachable", () => {
    const first = "Aishath Mariyam Abdulrahman";
    const second = "Mohamed Ibrahim Hussain";
    const welcome = "With the blessings of our families, we warmly invite you to join our wedding and stay for dinner under the stars.";
    cy.viewport(320, 568);
    cy.intercept("GET", "**/invitation-studio/session", { body: { role: "ADMIN" } });
    cy.intercept("GET", "**/invitation-studio/invitations", { body: [] });
    cy.intercept("GET", "**/invitation-studio/settings", { body: { orderPhone: "" } });
    cy.visit("/invitation-studio", { onBeforeLoad: (win) => win.sessionStorage.setItem("invitationStudioToken", "test") });
    cy.contains("button", "Create invitation").click();
    cy.contains("button", "Use W10").click();
    cy.contains("label", "First partner’s name").find("input").type(first, { delay: 0 });
    cy.contains("label", "Second partner’s name").find("input").type(second, { delay: 0 });
    cy.contains("label", "Welcome message").find("textarea").type(welcome, { delay: 0 });
    cy.contains("button", "Preview invitation").click();
    cy.contains("button", "Open invitation").click();
    cy.contains("button", /Skip intro|Wedding details/).click();
    cy.get('[data-wedding-theme="W10"] article').should(($article) => {
      const article = $article[0];
      expect(article.scrollWidth).to.be.at.most(article.clientWidth);
      expect(article.getBoundingClientRect().right).to.be.at.most(320);
    }).within(() => {
      cy.get("h1").should("contain.text", first).and("contain.text", second);
      cy.contains("p", welcome).should("be.visible");
      cy.contains("button", "Try RSVP").click({ scrollBehavior: "center" });
      cy.get('[role="status"]').should("contain.text", "does not send a message");
      cy.contains("button", "View envelope again").click({ scrollBehavior: "center" });
    });
    cy.contains("button", "Open invitation").should("be.focused");
  });

  it("offers Rose & Gold in the catalogue and previews a custom invitation without photos", () => {
    cy.visit("/invitation-templates");
    cy.contains("h2", "Rose & Gold").closest("article").within(() => {
      cy.contains("a", "View demo").should("have.attr", "href", "/invitation-templates/w10");
    });
    cy.intercept("GET", "**/invitation-studio/session", { body: { role: "ADMIN" } });
    cy.intercept("GET", "**/invitation-studio/invitations", { body: [] });
    cy.intercept("GET", "**/invitation-studio/settings", { body: { orderPhone: "" } });
    cy.visit("/invitation-studio", { onBeforeLoad: (win) => win.sessionStorage.setItem("invitationStudioToken", "test") });
    cy.contains("button", "Create invitation").click();
    cy.contains("button", "Use W10").click();
    cy.contains("label", "First partner’s name").find("input").type("Aisha");
    cy.contains("label", "Second partner’s name").find("input").type("Imran");
    cy.contains("Couple photo (optional)").should("exist");
    cy.contains("button", "Preview invitation").click();
    cy.get('[data-wedding-theme="W10"]').within(() => {
      cy.contains("button", "Open invitation").click();
      cy.contains("button", /Skip intro|Wedding details/).click();
      cy.contains("h1", "Aisha & Imran").should("be.visible");
      cy.contains("Anjali").should("not.exist");
    });
  });
});
