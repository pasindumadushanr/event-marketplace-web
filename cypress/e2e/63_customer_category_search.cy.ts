const catalogue = Array.from({ length: 17 }, (_, index) => {
  const n = index + 1;
  const prefix = `mc${String(n).padStart(3, "0")}`;
  return {
    id: `root-${n}`,
    name: n === 1 ? "Venues & Locations" : n === 17 ? "Other Wedding & Lifestyle Services" : `Wedding category ${n}`,
    slug: `${prefix}-${n === 17 ? "other-wedding-and-lifestyle-services" : `group-${n}`}`,
    parentId: null,
    status: "ACTIVE",
  };
});

const rows = [
  { id: "old-photos", name: "Legacy Photography", slug: "photography-media", parentId: null, status: "ACTIVE" },
  { id: "banquet", name: "Banquet & Reception Halls", slug: "mc001-banquet-and-reception-halls", parentId: "root-1", status: "ACTIVE" },
  { id: "banking", name: "Banking & Financial Services", slug: "mc017-banking-and-financial-services", parentId: "root-17", status: "ACTIVE" },
  { id: "old-disabled", name: "Inactive group", slug: "inactive-group", parentId: "root-17", status: "INACTIVE" },
  ...catalogue.slice().reverse(),
];

describe("Customer category search", () => {
  beforeEach(() => {
    cy.intercept("GET", "**/business-categories", { body: rows }).as("catalogue");
    cy.intercept("GET", "**/discovery/search*", (req) => {
      if (req.query.categoryId === "banking") req.alias = "bankingSearch";
      if (req.query.categoryId === "root-1") req.alias = "venuesSearch";
      if (req.query.categorySlug === "photography-media") req.alias = "legacySearch";
      if (req.query.q === "Personal Loans") req.alias = "keywordSearch";
      req.reply({ body: { data: [], meta: { total: 0, totalPages: 1 } } });
    }).as("search");
  });

  it("shows the 17 main categories first and submits only the selected branch", () => {
    cy.viewport(390, 844);
    cy.visit("/search");
    cy.wait("@search");
    cy.contains("label", "Main category").find("select").children("option").should("have.length", 18);
    cy.contains("label", "Main category").find("optgroup")
      .should("have.attr", "label", "Previous categories")
      .and("contain", "Legacy Photography");
    cy.contains("label", "Main category").find("select").select("root-17");
    cy.contains("label", "Subcategory").find("select")
      .should("contain", "Banking & Financial Services")
      .and("not.contain", "Banquet & Reception Halls")
      .and("not.contain", "Inactive group")
      .select("banking");
    cy.contains("button", "Apply Filters").click();
    cy.wait("@bankingSearch").its("request.query.categoryId").should("equal", "banking");
    cy.contains("label", "Main category").find("select").select("root-1");
    cy.contains("label", "Subcategory").find("select").should("have.value", "");
    cy.contains("button", "Apply Filters").click();
    cy.wait("@venuesSearch").its("request.query.categoryId").should("equal", "root-1");
  });

  it("keeps legacy category links and keyword searches working", () => {
    cy.visit("/search?categorySlug=photography-media");
    cy.wait("@legacySearch").its("request.query.categorySlug").should("equal", "photography-media");
    cy.contains("label", "Main category").find("select").should("have.value", "old-photos");
    cy.visit("/search?q=Personal%20Loans");
    cy.wait("@keywordSearch").its("request.query.q").should("equal", "Personal Loans");
    cy.contains("label", "Main category").find("select").should("have.value", "");
  });

  it("lets customers choose a new main category from the homepage search", () => {
    cy.visit("/", {
      onBeforeLoad(win) {
        win.sessionStorage.setItem("nakathata_prelaunch_dismissed", "true");
      },
    });
    cy.wait("@catalogue");
    cy.get('button[aria-label="Show service categories"]').click({ scrollBehavior: "center" });
    cy.contains('[role="option"]', "Other Wedding & Lifestyle Services").click({ scrollBehavior: "center" });
    cy.contains("button", "Find Vendors").click({ scrollBehavior: "center" });
    cy.location("search").should("include", "categorySlug=mc017-other-wedding-and-lifestyle-services");
    cy.contains("label", "Subcategory").find("select").should("contain", "Banking & Financial Services");
  });
});
