describe("Memory album tools", () => {
  it("lists and searches only Memories orders on mobile",()=>{
    cy.viewport(375,812);
    cy.intercept("GET","**/design-studio/session",{body:{name:"Studio preview"}});
    cy.intercept("GET","**/design-studio/projects",{body:[
      {id:"album",docKind:"Nakathata Memories",docNumber:"MEM-123",couple:"Test Couple",date:"2027-03-15"},
      {id:"other",docKind:"Wedding Agenda",couple:"Other Wedding"},
    ]});
    cy.visit("/design-studio/memories");
    cy.get(".memory-hub",{timeout:20000}).should("not.contain","Other Wedding");
    cy.contains("article","Test Couple").should("be.visible");
    cy.get(".memory-hub input").type("unknown");
    cy.get(".memory-hub article").should("not.exist");
    cy.get(".memory-hub input").clear().type("MEM-123");
    cy.get(".memory-shortcuts button").should("have.length",4);
    cy.document().then(doc=>expect(doc.documentElement.scrollWidth).to.be.at.most(375));
  });
  it("explains a five-item Drive album and opens the package selector",()=>{
    cy.intercept("GET","**/design-studio/session",{body:{name:"Studio preview"}});
    cy.intercept("GET","**/design-studio/projects",{body:[]});
    cy.intercept("POST","**/design-studio/projects",{body:{id:"example",revision:1}});
    cy.intercept("GET","**/design-studio/projects/example/memories",{body:{
      storage:"drive",folder:"example",token:"demo-example",files:5,bytes:26*1048576,
      settings:{plan:"Starter",privacy:"shared",photos:true,videos:true,wishes:true,thanks:"",theme:"ivory",language:"en",opens:"",closes:"",names:"optional"},
      active:true,revision:1
    }});
    cy.visit("/design-studio");
    cy.contains("button","Open Memories",{timeout:18000}).click();
    cy.location("pathname").should("eq","/design-studio/memories");
    cy.contains("button","New Memories order",{timeout:18000}).click();
    cy.get(".order-grid input").first().clear().type("Amaya & Kavindu");
    cy.get(".order-grid input[type=date]").type("2027-03-15");
    cy.get(".order-grid select").select("drive");
    cy.contains("button","Save order").click();
    cy.contains(".album-storage","No package storage cap").should("be.visible");
    cy.contains("dt","Saved items").next().should("have.text","5");
    cy.document().then(doc=>doc.querySelector<HTMLElement>("nextjs-portal")?.style.setProperty("display","none","important"));
    for(const width of [1280,390]){
      cy.viewport(width,900);
      if(width===1280)cy.screenshot("drive-desktop",{capture:"viewport",overwrite:true});
      else cy.get(".album-tools").screenshot("drive-"+width,{overwrite:true});
    }
    cy.contains("button","Change per-file limits").click();
    cy.get(".album-package select").first().should("be.visible").and("be.focused");
  });
  it("opens a sample order and previews all eight formats", () => {
    cy.visit("/design-studio/demo");
    cy.get("body").should("not.contain.text","Loading studio");
    // The demo renders buttons on the server before React attaches the handlers.
    cy.wait(2000);
    cy.contains("button","Open Memories",{timeout:15000}).click();
    cy.contains("button", "New Memories order", {timeout:15000}).click();
    cy.get(".order-grid input").first().clear().type("Sample & Demo");
    cy.get(".order-grid input[type=date]").type("2027-03-15");
    cy.get(".order-grid select").select("drive");
    cy.contains("button", "Save order").click();
    cy.contains(".album-storage","Couple’s Google Drive").should("be.visible");
    for(const width of [1280,768,390,320]){
      cy.viewport(width,900);
      cy.get(".album-steps .step-copy").each(label=>{
        const el=label[0], box=el.getBoundingClientRect(), btn=el.closest("button")!.getBoundingClientRect();
        expect(box.width).to.be.greaterThan(90);
        expect(box.bottom).to.be.at.most(btn.bottom);
        expect(el.scrollWidth).to.be.at.most(el.clientWidth+1);
      });
      cy.document().then(doc=>expect(doc.documentElement.scrollWidth).to.be.at.most(width));
      if(width===1280||width===390)cy.get(".album-tools").screenshot("album-tools-"+width,{overwrite:true});
    }
    cy.get(".album-steps button").should("have.length",4).eq(1).click();
    cy.contains("Who can see").should("be.visible");
    cy.get(".album-steps button").eq(2).click();
    cy.contains("Choose photo").should("be.visible");
    const pic = "public/images/hero/nakathata-coastal-wedding-v1.png";
    cy.get(".studio-story input").selectFile([pic,pic]);
    cy.get(".studio-story-grid img").should("have.length",2);
    cy.get('[aria-label="Move photo 2 earlier"]').click();
    cy.contains("button","Publish story").click();
    cy.contains("button","Hide story").click();
    cy.get(".studio-story-grid").contains("Remove").click();
    cy.get(".studio-story-grid img").should("have.length",1);
    cy.viewport(390,844);
    cy.get(".album-steps button").eq(3).click();
    cy.get(".mc-tools select").first().find("option").should("have.length",8);
    for(let i=0;i<8;i++) {
      cy.get(".mc-tools select").first().select(String(i)).should("have.value",String(i));
      cy.contains("button","Print / Save PDF").should("be.visible");
    }
    cy.contains("header button","Memories").click();
    cy.contains("article","Sample & Demo").contains("button","Print QR").click();
    cy.get(".mc-tools select").first().should("be.visible");
  });
});
