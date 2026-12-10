const welcome = "#home-welcome";
const witness = (win: Window, seen: () => void) => {
  // The short animation can finish before cy.visit resolves on a slow page.
  const observer = new MutationObserver(() => {
    if (win.document.querySelector(welcome + "[data-playing]")) {
      seen();
      observer.disconnect();
    }
  });
  observer.observe(win.document, { childList: true, subtree: true, attributes: true, attributeFilter: ["data-playing"] });
};

describe("Homepage welcome", () => {
  beforeEach(() => {
    cy.intercept("GET", "**/admin/cms/public/settings/SITE_MEDIA", { body: {} });
  });

  const showMidpoint = (width: number, height: number, screenshot: string) => {
    cy.viewport(width, height);
    // Install the fake clock before the inline entry script. Even if hydration
    // or image decoding takes longer than the welcome, the check stays stable.
    cy.clock(Date.now(), ["setTimeout", "clearTimeout"]);
    cy.visit("/");
    cy.get(welcome).should("have.attr", "data-playing");
    cy.get(welcome).then(($cover) => {
      $cover[0].getAnimations({ subtree: true }).forEach((animation) => {
        animation.pause();
        animation.currentTime = 1100;
      });
    });
    cy.get(welcome + " [data-welcome-decor]").should("have.css", "pointer-events", "none");
    cy.get(welcome + " [data-welcome-petal]:visible").its("length").should("be.greaterThan", 1);
    cy.get(welcome + " [data-welcome-glint]:visible").its("length").should("be.greaterThan", 0);
    cy.get(welcome + " [data-welcome-motif]").should("have.length", 2).each(($motif) => {
      const motif = $motif[0];
      const bounds = motif.getBoundingClientRect();
      const seal = motif.ownerDocument.querySelector(welcome + " img")!.parentElement!.getBoundingClientRect();
      expect(bounds.width, "motif is drawn").to.be.greaterThan(0);
      expect(bounds.right <= seal.left || bounds.left >= seal.right ||
        bounds.bottom <= seal.top || bounds.top >= seal.bottom, "motif stays clear of logo").to.equal(true);
      expect(motif.getAnimations({ subtree: true }).length, "motif has animated parts").to.be.greaterThan(0);
    });
    cy.get(welcome + " img").should("have.attr", "src").and("contain", "nakathata-logo.jpg");
    cy.get<HTMLImageElement>(welcome + " img").should(($image) => {
      expect($image[0].naturalWidth, "logo loaded").to.be.greaterThan(0);
    });
    cy.screenshot(screenshot, { capture: "viewport", disableTimersAndAnimations: false, overwrite: true });
  };

  it("frames the original logo, reveals Home after 2.8 seconds and skips repeat visits", () => {
    showMidpoint(1280, 800, "welcome-desktop");
    cy.tick(2799);
    cy.get(welcome).should("have.attr", "data-playing");
    cy.tick(1);
    cy.get(welcome).should("not.have.attr", "data-playing");
    cy.get(welcome).should("not.be.visible");
    cy.get("main h1").first().should("be.visible");
    cy.get('[role="dialog"][aria-label*="Official Launch"]').should("not.exist");
    cy.clock().invoke("restore");
    let replayed = false;
    cy.visit("/", { onBeforeLoad: (win) => witness(win, () => { replayed = true; }) });
    cy.get(welcome).should("not.be.visible");
    cy.then(() => expect(replayed).to.equal(false));
  });

  it("keeps petals around the mobile logo and lets a tap skip the welcome", () => {
    showMidpoint(390, 844, "welcome-mobile");
    cy.get(welcome + " img").then(($img) => {
      // BrandLogo crops the original image using its parent frame.
      const logo = $img[0].parentElement!.getBoundingClientRect();
      cy.get(welcome + " [data-welcome-petal]:visible").each(($petal) => {
        const p = $petal[0].getBoundingClientRect();
        expect(p.right <= logo.left || p.left >= logo.right ||
          p.bottom <= logo.top || p.top >= logo.bottom, "petal stays outside logo").to.equal(true);
      });
    });
    cy.get(welcome).click("topLeft");
    cy.get(welcome).should("not.have.attr", "data-playing");
    cy.get(welcome).should("not.be.visible");
    cy.get("main h1").first().should("be.visible");
  });

  it("goes straight to Home on mobile when reduced motion is requested", () => {
    cy.viewport(390, 844);
    cy.visit("/", { onBeforeLoad(win) {
      const native = win.matchMedia.bind(win);
      cy.stub(win, "matchMedia").callsFake((query: string) =>
        query === "(prefers-reduced-motion: reduce)" ? { matches: true } : native(query));
    } });
    cy.get(welcome).should("not.be.visible");
    cy.window().then(win => expect(win.sessionStorage.getItem("nakathata:home-welcome:seen")).to.equal(null));
    cy.get("main h1").first().should("be.visible");
  });
});
