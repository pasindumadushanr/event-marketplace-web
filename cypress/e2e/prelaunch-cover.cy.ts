describe("Homepage launch countdown", () => {
  for (const theme of ["gold", "pink", "home"]) it(theme + " shows the vendor link above the timer and remembers dismissal", () => {
    cy.clock(Date.parse("2026-12-15T12:00:00+05:30"), ["Date"]);
    cy.visit(theme === "home" ? "/" : "/launch-preview/" + theme);
    const cover = 'dialog[open][aria-label*="Official Launch"]';
    cy.get(cover, { timeout: 15000 }).should("be.visible");
    cy.get("#home-welcome").should("not.have.attr", "data-playing");
    if (theme !== "home") {
      cy.get("#home-welcome img").should("have.attr", "src", "/images/welcome-" + theme + "-perahera.webp");
      cy.get(cover).should("have.attr", "data-theme", theme);
    }
    cy.get(cover + " video").should("have.attr", "src", "/images/ayubowan-540.mp4");
    cy.get(cover + " video").should("have.prop", "currentTime").and("be.gt", 0);
    for (const [width, height] of [[360, 640], [393, 852], [768, 1024], [1440, 800]]) {
      cy.viewport(width, height);
      cy.get(cover + " video").should("have.prop", "videoWidth").and("be.gt", 0);
      cy.get(cover).should(($cover) => {
        const couple = $cover.find("video")[0].getBoundingClientRect();
        expect(couple.left).to.be.at.least(0);
        expect(couple.right).to.be.at.most(width);
        expect(couple.top).to.be.at.least(0);
        expect(couple.bottom).to.be.at.most(height);
        const title = $cover.find("h1")[0].getBoundingClientRect();
        expect(title.height).to.be.lessThan(2.2 * parseFloat($cover.find("h1").css("line-height")));
        if (width < 768) {
          const header = $cover.find("header")[0].getBoundingClientRect();
          expect(couple.top - header.bottom).to.be.within(8, 24);
          expect(couple.bottom).to.be.lessThan(title.top);
        } else {
          expect(couple.left).to.be.greaterThan(title.right);
        }
        const link = $cover.find('a[href="/vendor/register"]')[0];
        const seconds = $cover.find("span:contains(seconds)")[0];
        expect(link.getBoundingClientRect().bottom).to.be.lessThan(seconds.getBoundingClientRect().top);
        expect(seconds.getBoundingClientRect().bottom).to.be.lessThan(height);
        expect($cover[0].scrollWidth).to.equal($cover[0].clientWidth);
      });
      for (const choice of ["Pink", "Gold"]) {
        cy.contains(cover + " [role=group] button", choice).click().should("have.attr", "aria-pressed", "true");
        cy.get(cover).should("have.attr", "data-theme", choice.toLowerCase());
      }
      if (theme === "pink") cy.contains(cover + " button", "Pink").click();
      cy.screenshot(theme + "-couple-" + width, { capture: "viewport", overwrite: true });
    }
    if (theme !== "home") return;
    cy.contains(cover + " button", "Explore Website").click();
    cy.get(cover).should("not.exist");
    cy.reload();
    cy.window().its("sessionStorage.nakathata_prelaunch_dismissed").should("equal", "true");
    cy.get(cover).should("not.exist");
  });
});
