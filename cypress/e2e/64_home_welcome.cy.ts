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
    cy.clock(Date.now(), ["setTimeout", "clearTimeout"]);
    cy.visit("/", { onBeforeLoad(win) {
      win.document.addEventListener("playing", event => {
        const film = event.target as HTMLVideoElement;
        if (film.closest(welcome)) {
          film.pause();
          film.currentTime = 1.6;
        }
      }, true);
    } });
    cy.get<HTMLVideoElement>(welcome + " video").should(($video) => {
      const film = $video[0];
      expect(film.videoWidth).to.equal(720);
      expect(film.paused).to.equal(true);
      expect(film.readyState).to.be.at.least(2);
      expect(film.currentTime).to.be.closeTo(1.6, 0.1);
      expect(film.clientWidth).to.equal(Math.min(film.ownerDocument.documentElement.clientWidth, height, 720));
    });
    cy.get<HTMLImageElement>(welcome + " img").should(($img) => {
      expect($img[0].naturalWidth).to.equal(1600);
      expect($img.css("opacity")).to.equal("1");
    });
    cy.screenshot(screenshot, { capture: "viewport", disableTimersAndAnimations: false, overwrite: true });
  };

  it("plays the lotus and procession, then skips repeat visits", () => {
    showMidpoint(1280, 800, "welcome-desktop");
    cy.get(welcome + " video").then(($film) => $film[0].dispatchEvent(new Event("ended")));
    cy.get(welcome).should("not.be.visible");
    cy.clock().invoke("restore");
    let replayed = false;
    cy.visit("/", { onBeforeLoad: (win) => witness(win, () => { replayed = true; }) });
    cy.get(welcome).should("not.be.visible");
    cy.then(() => expect(replayed).to.equal(false));
  });

  it("fits on mobile and lets a tap skip the welcome", () => {
    showMidpoint(390, 844, "welcome-mobile");
    cy.get(welcome).click("topLeft");
    cy.get(welcome).should("not.be.visible");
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
