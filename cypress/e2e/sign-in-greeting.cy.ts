describe("Sign-in greeting", () => {
  for (const role of ["CUSTOMER", "VENDOR"]) {
    for (const method of ["email", "Google"]) {
      it("welcomes " + role + " once after " + method + " sign-in", () => {
        const vendor = role === "VENDOR";
        const email = "test@example.test";
        const accessToken = "header." + btoa(JSON.stringify({sub:"example",role,email})) + ".signature";
        cy.viewport(vendor ? 390 : 1200, 800);
        cy.intercept("GET", "**/vendor/business/onboarding/status", {body:{emailVerified:true,vendorStatus:"NOT_STARTED"}});
        cy.intercept("GET", "**/vendor/business", {statusCode:404,body:{message:"Complete onboarding"}});
        if (method === "Google") {
          cy.visit("/auth/callback#accessToken=" + accessToken + "&refreshToken=test");
        } else {
          cy.intercept("POST", "**/auth/login", {body:{accessToken,refreshToken:"test",user:{id:"example",email,roleName:role}}});
          cy.visit(vendor ? "/vendor/login" : "/login");
          cy.get("#email").type(email);
          cy.get("#password").type("example-password");
          cy.get("form button").click();
        }
        cy.location("pathname",{timeout:25000}).should("match", vendor ? /^\/vendor$/ : /^\/account/);
        cy.contains('[role="status"]', "Welcome to").should("be.visible").find("img").should("have.attr","alt","Nakathata.lk");
        if (method === "email") cy.screenshot(role,{capture:"viewport",overwrite:true});
        cy.contains('[role="status"]', "Welcome to").should("not.exist");
        cy.reload();
        cy.contains('[role="status"]', "Welcome to").should("not.exist");
      });
    }
  }
});
