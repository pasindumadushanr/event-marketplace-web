describe("Homepage launch countdown", () => {
  it("shows the vendor link above the timer and remembers dismissal", () => {
    cy.clock(Date.parse("2026-12-15T12:00:00+05:30"), ["Date"]);
    cy.visit("/");
    const cover = 'dialog[open][aria-label*="Official Launch"]';
    cy.get(cover, { timeout: 15000 }).should("be.visible");
    cy.get("#home-welcome").should("not.have.attr", "data-playing");
    for (const [width, height] of [[360, 640], [393, 852], [768, 1024], [1440, 800]]) {
      cy.viewport(width, height);
      cy.get(cover + ' img[src="/images/launch-lilies.webp"]')
        .should("have.length", 2)
        .each(($image) => {
          cy.wrap($image).should("have.prop", "naturalWidth").and("be.gt", 0);
        });
      cy.get(cover).should(($cover) => {
        if (width < 640) {
          const explore = $cover.find("button")[0].getBoundingClientRect();
          const badge = $cover.find("span:contains(Launching January 1, 2027)")[0];
          expect(badge.getBoundingClientRect().top - explore.bottom).to.be.lessThan(44);
          expect($cover.find("span:contains(Wedding & Event Services)")).not.to.be.visible;
        }
        const link = $cover.find('a[href="/vendor/register"]')[0];
        const seconds = $cover.find("span:contains(Seconds)")[0];
        expect(link.getBoundingClientRect().bottom).to.be.lessThan(seconds.getBoundingClientRect().top);
        expect(seconds.getBoundingClientRect().bottom).to.be.lessThan(height);
        expect($cover[0].scrollWidth).to.equal($cover[0].clientWidth);
      });
    }
    cy.contains(cover + " button", "Explore Website").click();
    cy.get(cover).should("not.exist");
    cy.reload();
    cy.window().its("sessionStorage.nakathata_prelaunch_dismissed").should("equal", "true");
    cy.get(cover).should("not.exist");
  });
});
