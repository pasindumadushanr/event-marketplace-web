export {};
describe("Vendor quick application", () => {
  it("saves and sends from the category step without visiting optional steps", () => {
    cy.viewport(360,760);
    let saved = false;
    let sent = false;
    cy.intercept("GET","**/business-categories",{body:[{id:"photo",name:"Photography",slug:"photography",parentId:null,status:"ACTIVE"}]});
    cy.intercept("GET","**/vendor/business/onboarding/status",req=>req.reply({body:{emailVerified:true,vendorStatus:sent?"UNDER_REVIEW":"NOT_STARTED"}}));
    cy.intercept("GET","**/vendor/business",req=>req.reply({statusCode:saved?200:404,body:saved?{id:"business",name:"Test Studio",status:"INACTIVE",vendorStatus:"UNDER_REVIEW"}:{}}));
    cy.intercept("GET","**/vendor/packages",{body:[]});
    cy.intercept("GET","**/vendor/gallery",{body:[]});
    cy.intercept("POST","**/vendor/business/onboarding/wizard",req=>{
      expect(req.body.categoryId).to.equal("photo");
      expect(req.body).not.to.have.property("logo");
      saved=true;
      req.reply({body:{id:"business"}});
    }).as("save");
    cy.intercept("POST","**/vendor/business/profile-review",req=>{
      expect(saved).to.equal(true);
      sent=true;
      req.reply({body:{vendorStatus:"UNDER_REVIEW"}});
    }).as("send");
    cy.visit("/vendor/onboarding",{onBeforeLoad(win){
      win.localStorage.setItem("accessToken","local-test-only");
      win.localStorage.setItem("user",JSON.stringify({id:"test",roleName:"VENDOR",firstName:"Test"}));
    }});
    cy.get('input[name="name"]').type("Test Studio");
    cy.get('input[name="email"]').type("test@example.com");
    cy.get('input[name="phone"]').type("0771234567");
    cy.contains("button","Next").click();
    cy.contains("label","Photography").find("input").check();
    cy.contains("button","Send for approval").click();
    cy.wait("@save");
    cy.wait("@send");
    cy.contains("h2","Waiting for admin approval").should("be.visible");
    cy.get("@send.all").should("have.length",1);
  });
});
