describe("Sage & Crystal", () => {
  it("opens the invitation and previews the schedule and RSVP", () => {
    cy.viewport(390,844);
    cy.visit("/invitation-templates/w11");
    cy.get("video").should(el => expect((el[0] as HTMLVideoElement).currentTime).to.be.greaterThan(0));
    cy.get("[data-scene] > div").should("have.css","scrollbar-width","none");
    cy.contains("button","Pause").click();
    cy.get("[data-scene='0']").screenshot("intro",{overwrite:true});
    [8,15,21].forEach((time,index)=>{
      cy.get("video").then(el => { (el[0] as HTMLVideoElement).currentTime = time; });
      cy.get("[data-scene]").should("have.attr","data-scene",String(index+1));
      cy.get("[data-scene] > div").should("have.css","scrollbar-width","none");
      cy.get("[data-scene] video").should(el => expect((el[0] as HTMLVideoElement).seeking).to.equal(false));
      cy.get("[data-scene] > div > :last-child").should("have.css","opacity","1");
      cy.get("[data-scene] > div").should(el => {
        expect(el[0].scrollHeight).to.be.lte(el[0].clientHeight+1);
        expect(el[0].scrollWidth).to.be.lte(el[0].clientWidth+1);
      });
      cy.get("[data-scene]").screenshot("scene-"+index,{overwrite:true});
    });
    cy.contains("button","Open invitation").click();
    cy.contains("a","Get directions").should("have.attr","href").and("include","Kandy");
    cy.contains("li","Poruwa Ceremony").should("exist");
    cy.screenshot("sage",{overwrite:true});
    cy.contains("button","Send RSVP").click();
    cy.get('[role="status"]').should("contain.text","preview");
    cy.document().its("documentElement.scrollWidth").should("be.lte",390);
  });
});
