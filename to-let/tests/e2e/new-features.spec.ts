import { test, expect } from "@playwright/test";

test.describe("New Features End-to-End Verification", () => {
  test("Owner can view Financial Reports & Expenses", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("Email address").fill("landlord@tolet.com");
    await page.locator('input[type="password"]').fill("Landlord@123456");
    await page.getByRole("button", { name: "Log in" }).click();

    await page.waitForURL((url) => url.pathname.includes("/owner"), { timeout: 15000 });
    await page.goto("/owner/reports");

    await expect(page.getByRole("heading", { name: "Finances & Reports" })).toBeVisible();
    await expect(page.getByText("Rent Collections")).toBeVisible();
    await expect(page.getByText("Net Monthly Income")).toBeVisible();
    await expect(page.getByRole("button", { name: "Print / PDF" })).toBeVisible();
  });

  test("Owner can view Maintenance Tickets and Caretakers portal", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("Email address").fill("landlord@tolet.com");
    await page.locator('input[type="password"]').fill("Landlord@123456");
    await page.getByRole("button", { name: "Log in" }).click();

    await page.waitForURL((url) => url.pathname.includes("/owner"), { timeout: 15000 });

    // Maintenance
    await page.goto("/owner/maintenance");
    await expect(page.getByRole("heading", { name: "Maintenance & Repairs" })).toBeVisible();

    // Caretakers
    await page.goto("/owner/caretakers");
    await expect(page.getByRole("heading", { name: "Caretaker Staff" })).toBeVisible();
  });

  test("Caretaker can access Assigned Buildings, Rent collection, and Staff Notifications", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("Email address").fill("caretaker@tolet.com");
    await page.locator('input[type="password"]').fill("Caretaker@123456");
    await page.getByRole("button", { name: "Log in" }).click();

    await page.waitForURL((url) => url.pathname.includes("/caretaker"), { timeout: 15000 });

    // Buildings
    await page.goto("/caretaker/buildings");
    await expect(page.getByRole("heading", { name: "Assigned Buildings" })).toBeVisible();

    // Rent
    await page.goto("/caretaker/rent");
    await expect(page.getByRole("heading", { name: "Rent Collection & Receipts" })).toBeVisible();

    // Notifications
    await page.goto("/caretaker/notifications");
    await expect(page.getByRole("heading", { name: "Staff Announcements & Alerts" })).toBeVisible();
  });

  test("Tenant can access Payments and Notifications", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("Email address").fill("tenant@tolet.com");
    await page.locator('input[type="password"]').fill("Tenant@123456");
    await page.getByRole("button", { name: "Log in" }).click();

    await page.waitForURL((url) => url.pathname.includes("/tenant"), { timeout: 15000 });

    // Payments
    await page.goto("/tenant/payments");
    await expect(page.getByRole("heading", { name: "Payments & Receipts" })).toBeVisible();

    // Notifications
    await page.goto("/tenant/notifications");
    await expect(page.getByRole("heading", { name: "Notifications & Alerts" })).toBeVisible();
  });

  test("Admin can access Broadcast Notifications", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("Email address").fill("admin@tolet.com");
    await page.locator('input[type="password"]').fill("Admin@123456");
    await page.getByRole("button", { name: "Log in" }).click();

    await page.waitForURL((url) => url.pathname.includes("/admin"), { timeout: 15000 });

    await page.goto("/admin/notifications");
    await expect(page.getByRole("heading", { name: "Broadcast Notifications" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Send Broadcast" })).toBeVisible();
  });
});
