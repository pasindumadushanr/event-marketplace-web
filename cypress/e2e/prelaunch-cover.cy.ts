describe("Homepage launch countdown", () => {
  it("shows the vendor link above the timer and remembers dismissal", () => {
    cy.clock(Date.parse("2026-12-15T12:00:00+05:30"), ["Date"]);
    cy.visit("/");
    const cover = 'dialog[open][aria-label*="Official Launch"]';
    cy.get(cover, { timeout: 15000 }).should("be.visible");
    cy.get("#home-welcome").should("not.have.attr", "data-playing");
    for (const [width, height] of [[360, 640], [393, 852], [768, 1024], [1440, 800]]) {
      cy.viewport(width, height);
      cy.get(cover + " img").should("have.prop", "naturalWidth").and("be.gt", 0);
      cy.get(cover).should(($cover) => {
        const couple = $cover.find("img")[0].getBoundingClientRect();
        const title = $cover.find("h1")[0].getBoundingClientRect();
        if (width < 768) {
          const explore = $cover.find("button")[0].getBoundingClientRect();
          expect(couple.top - explore.bottom).to.be.within(8, 24);
          expect(couple.bottom).to.be.lessThan(title.top);
          const form = $cover.find("form")[0].getBoundingClientRect();
          const footer = $cover.find("footer")[0].getBoundingClientRect();
          const badge = $cover.find("p")[0].getBoundingClientRect();
          expect(footer.top - form.bottom).to.be.closeTo(title.top - badge.bottom, 6);
        } else {
          expect(couple.right).to.be.lessThan(title.left);
        }
        const link = $cover.find('a[href="/vendor/register"]')[0];
        const seconds = $cover.find("span:contains(seconds)")[0];
        expect(link.getBoundingClientRect().bottom).to.be.lessThan(seconds.getBoundingClientRect().top);
        expect(seconds.getBoundingClientRect().bottom).to.be.lessThan(height);
        expect($cover[0].scrollWidth).to.equal($cover[0].clientWidth);
      });
      cy.screenshot("couple-" + width, { capture: "viewport", overwrite: true });
    }
    cy.contains(cover + " button", "Explore Website").click();
    cy.get(cover).should("not.exist");
    cy.reload();
    cy.window().its("sessionStorage.nakathata_prelaunch_dismissed").should("equal", "true");
    cy.get(cover).should("not.exist");
  });
});
