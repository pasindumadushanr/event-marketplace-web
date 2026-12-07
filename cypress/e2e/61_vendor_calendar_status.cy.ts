const dateButton = (date: string, status: string) => cy.get(`button[aria-label="${date}, ${status}"]`);
const dialog = () => cy.get('[role="dialog"]');

describe("Vendor calendar date statuses", () => {
  beforeEach(() => {
    cy.viewport(390, 844);
    cy.clock(Date.UTC(2027, 0, 15, 6), ["Date"]);
    let settings = { blockedDates: ["2027-01-20"], manuallyBookedDates: ["2027-02-01"] };
    cy.intercept("GET", "**/vendor/business/onboarding/status", { body: { emailVerified: true, vendorStatus: "APPROVED" } });
    cy.intercept("GET", "**/vendor/business", (request) => {
      request.reply({ body: { id: "business-1", name: "Sunrise Photography", profileSettings: settings } });
    });
    cy.intercept("GET", "**/bookings/vendor", { body: [
      { id: "confirmed-1", date: "2027-01-30T00:00:00.000Z", status: "CONFIRMED", package: { name: "Wedding Photography" }, customer: { firstName: "Alice", lastName: "Silva" } },
      { id: "pending-1", date: "2027-01-19T00:00:00.000Z", status: "PENDING" },
    ] });
    cy.intercept("PATCH", "**/vendor/business", (request) => {
      settings = { ...settings, ...request.body.profileSettings };
      request.reply({ body: { id: "business-1", profileSettings: settings } });
    }).as("saveAvailability");
    cy.visit("/vendor/calendar", { onBeforeLoad(win) {
      win.localStorage.setItem("accessToken", "local-test-only");
      win.localStorage.setItem("user", JSON.stringify({ id: "vendor-test", firstName: "Test", roleName: "VENDOR" }));
    } });
  });

  it("saves, reloads and clears a manual date mark from the phone calendar", () => {
    cy.get('time[datetime="2027-01-14"]').parent().should("have.class", "bg-slate-100").and("not.match", "button");
    dateButton("2027-01-19", "No mark").click();
    dialog().find('input[value="unavailable"]').check();
    dialog().contains("button", "Save changes").click();
    cy.wait("@saveAvailability").its("request.body.profileSettings.blockedDates").should("include", "2027-01-19");
    dateButton("2027-01-19", "Unavailable").should("have.class", "bg-rose-100").and("have.focus").click();
    dialog().find('input[value="booked"]').check();
    dialog().contains("button", "Save changes").click();
    cy.wait("@saveAvailability").its("request.body.profileSettings").should("deep.equal", {
      blockedDates: ["2027-01-20"], manuallyBookedDates: ["2027-01-19", "2027-02-01"],
    });
    cy.reload();
    dateButton("2027-01-19", "Booked").should("have.class", "bg-emerald-100").click();
    dialog().find('input[value="booked"]').should("be.checked");
    dialog().find('input[value="clear"]').check();
    dialog().contains("button", "Save changes").click();
    cy.wait("@saveAvailability").its("request.body.profileSettings.manuallyBookedDates").should("deep.equal", ["2027-02-01"]);
    dateButton("2027-01-19", "No mark").should("have.class", "bg-white");
  });

  it("keeps confirmed bookings read-only and skips both kinds of booked days in a holiday range", () => {
    dateButton("2027-01-30", "Booked").click();
    dialog().contains("Booked through Nakathata").should("be.visible");
    dialog().contains("Wedding Photography").should("be.visible");
    dialog().contains("button", "Save changes").should("not.exist");
    dialog().find('[data-slot="dialog-close"]').click();

    cy.contains("button", "Block dates").click();
    cy.get("#block-from").type("2027-01-29");
    cy.get("#block-until").type("2027-01-28");
    cy.contains("button", "Save blocked dates").should("be.disabled");
    cy.get("#block-until").clear().type("2027-02-04");
    cy.contains("7 days selected · 2 booked days will be skipped").should("be.visible");
    cy.contains("button", "Save blocked dates").click();
    cy.wait("@saveAvailability").its("request.body.profileSettings").should("deep.equal", {
      blockedDates: ["2027-01-20", "2027-01-29", "2027-01-31", "2027-02-02", "2027-02-03", "2027-02-04"],
    });
    dateButton("2027-01-30", "Booked").should("have.class", "bg-emerald-100");
    cy.get('button[aria-label="Next month"]').click();
    dateButton("2027-02-01", "Booked").should("have.class", "bg-emerald-100");
    dateButton("2027-02-02", "Unavailable").should("have.class", "bg-rose-100");
  });
});
