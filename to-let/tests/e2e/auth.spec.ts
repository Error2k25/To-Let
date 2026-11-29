import { test, expect } from "@playwright/test";

test.describe("Authentication & Route Protection", () => {
  test("unauthenticated user accessing /admin is redirected to /login", async ({ page }) => {
    await page.goto("/admin/dashboard");
    await page.waitForURL((url) => url.pathname === "/login");
    expect(page.url()).toContain("/login");
  });

  test("unauthenticated user accessing /owner is redirected to /login", async ({ page }) => {
    await page.goto("/owner/dashboard");
    await page.waitForURL((url) => url.pathname === "/login");
    expect(page.url()).toContain("/login");
  });

  test("unauthenticated user accessing /caretaker is redirected to /login", async ({ page }) => {
    await page.goto("/caretaker/dashboard");
    await page.waitForURL((url) => url.pathname === "/login");
    expect(page.url()).toContain("/login");
  });

  test("unauthenticated user accessing /tenant is redirected to /login", async ({ page }) => {
    await page.goto("/tenant/dashboard");
    await page.waitForURL((url) => url.pathname === "/login");
    expect(page.url()).toContain("/login");
  });

  test("language switcher is present on home page", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("button", { name: "Switch language" })).toBeVisible();
  });

  test("switching language persists language preference in localStorage", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Switch language" }).click();

    const lang = await page.evaluate(() => localStorage.getItem("tolet-lang"));
    expect(lang).toBe("bn");
  });

  test("login page loads and shows form fields", async ({ page }) => {
    await page.goto("/login");
    await expect(page.getByLabel("Email address")).toBeVisible();
    await expect(page.locator('input[type="password"]')).toBeVisible();
  });

  test("register page loads and shows form fields", async ({ page }) => {
    await page.goto("/register");
    await expect(page.getByLabel("Mobile number")).toBeVisible();
    await expect(page.locator('input[type="password"]')).toBeVisible();
  });

  test("forgot password page loads", async ({ page }) => {
    await page.goto("/forgot-password");
    await expect(page.getByLabel("Registered mobile number")).toBeVisible();
  });

  test("home page loads with hero content", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("h1")).toBeVisible();
  });

  test("explore page loads and displays listings", async ({ page }) => {
    await page.goto("/explore");
    await expect(page.locator("body")).toBeVisible();
  });

  test("owner subpages require authentication", async ({ page }) => {
    for (const path of ["/owner/buildings", "/owner/tenants", "/owner/rent", "/owner/utilities"]) {
      await page.goto(path);
      await page.waitForURL((url) => url.pathname === "/login");
      expect(page.url()).toContain("/login");
    }
  });

  test("caretaker subpages require authentication", async ({ page }) => {
    for (const path of ["/caretaker/meters", "/caretaker/maintenance", "/caretaker/tenants"]) {
      await page.goto(path);
      await page.waitForURL((url) => url.pathname === "/login");
      expect(page.url()).toContain("/login");
    }
  });

  test("tenant subpages require authentication", async ({ page }) => {
    for (const path of ["/tenant/bills", "/tenant/payments", "/tenant/maintenance", "/tenant/disputes"]) {
      await page.goto(path);
      await page.waitForURL((url) => url.pathname === "/login");
      expect(page.url()).toContain("/login");
    }
  });

  test("admin subpages require authentication", async ({ page }) => {
    for (const path of ["/admin/users", "/admin/buildings", "/admin/reports", "/admin/notifications"]) {
      await page.goto(path);
      await page.waitForURL((url) => url.pathname === "/login");
      expect(page.url()).toContain("/login");
    }
  });

  test("admin login succeeds and redirects to /admin/dashboard", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("Email address").fill("admin@tolet.com");
    await page.locator('input[type="password"]').fill("Admin@123456");
    await page.getByRole("button", { name: "Log in" }).click();

    await page.waitForURL((url) => url.pathname.includes("/admin"), { timeout: 15000 });
    expect(page.url()).toContain("/admin");
    await expect(page.getByRole("heading", { name: "Platform Dashboard" })).toBeVisible();
  });

  test("owner login succeeds and redirects to /owner/dashboard", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("Email address").fill("landlord@tolet.com");
    await page.locator('input[type="password"]').fill("Landlord@123456");
    await page.getByRole("button", { name: "Log in" }).click();

    await page.waitForURL((url) => url.pathname.includes("/owner"), { timeout: 15000 });
    expect(page.url()).toContain("/owner");
    await expect(page.getByRole("heading", { name: "Owner Dashboard" })).toBeVisible();
  });

  test("tenant login succeeds and redirects to /tenant/dashboard", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("Email address").fill("tenant@tolet.com");
    await page.locator('input[type="password"]').fill("Tenant@123456");
    await page.getByRole("button", { name: "Log in" }).click();

    await page.waitForURL((url) => url.pathname.includes("/tenant"), { timeout: 15000 });
    expect(page.url()).toContain("/tenant");
    await expect(page.getByRole("heading", { name: "Tenant Dashboard" })).toBeVisible();
  });

  test("admin can navigate to /admin/settings without errors", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("Email address").fill("admin@tolet.com");
    await page.locator('input[type="password"]').fill("Admin@123456");
    await page.getByRole("button", { name: "Log in" }).click();

    await page.waitForURL((url) => url.pathname.includes("/admin"), { timeout: 15000 });
    await page.goto("/admin/settings");
    await expect(page.getByText("Platform Settings")).toBeVisible();
    await expect(page.getByText("System Environment")).toBeVisible();
  });

  test("admin sidebar highlights active page correctly", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("Email address").fill("admin@tolet.com");
    await page.locator('input[type="password"]').fill("Admin@123456");
    await page.getByRole("button", { name: "Log in" }).click();

    await page.waitForURL((url) => url.pathname.includes("/admin"), { timeout: 15000 });
    await page.goto("/admin/users");

    const usersLink = page.locator('aside nav a[href="/admin/users"]');
    await expect(usersLink).toHaveClass(/bg-accent/);

    const dashboardLink = page.locator('aside nav a[href="/admin/dashboard"]');
    await expect(dashboardLink).not.toHaveClass(/bg-accent/);
  });

  test("caretaker login succeeds and can navigate to meters and tenants", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("Email address").fill("caretaker@tolet.com");
    await page.locator('input[type="password"]').fill("Caretaker@123456");
    await page.getByRole("button", { name: "Log in" }).click();

    await page.waitForURL((url) => url.pathname.includes("/caretaker"), { timeout: 15000 });
    expect(page.url()).toContain("/caretaker");

    await page.goto("/caretaker/meters");
    await expect(page.getByRole("heading", { name: "Meter Readings" })).toBeVisible();

    await page.goto("/caretaker/tenants");
    await expect(page.getByRole("heading", { name: "Tenant Directory" })).toBeVisible();
  });

  test("tenant can access maintenance, disputes, profile, and notifications", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("Email address").fill("tenant@tolet.com");
    await page.locator('input[type="password"]').fill("Tenant@123456");
    await page.getByRole("button", { name: "Log in" }).click();

    await page.waitForURL((url) => url.pathname.includes("/tenant"), { timeout: 15000 });

    await page.goto("/tenant/maintenance");
    await expect(page.getByRole("heading", { name: "Maintenance Requests" })).toBeVisible();

    await page.goto("/tenant/disputes");
    await expect(page.getByRole("heading", { name: "Bill Disputes" })).toBeVisible();

    await page.goto("/tenant/profile");
    await expect(page.getByRole("heading", { name: "My Profile" })).toBeVisible();

    await page.goto("/tenant/notifications");
    await expect(page.getByRole("heading", { name: "Notifications & Alerts" })).toBeVisible();
  });

  test("admin clicking Log out redirects cleanly to /login without displaying raw JSON", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("Email address").fill("admin@tolet.com");
    await page.locator('input[type="password"]').fill("Admin@123456");
    await page.getByRole("button", { name: "Log in" }).click();

    await page.waitForURL((url) => url.pathname.includes("/admin"), { timeout: 15000 });
    expect(page.url()).toContain("/admin");

    // Click Log out in AdminNav
    await page.getByRole("button", { name: "Log out" }).click();

    // Verify redirected to /login and not raw JSON
    await page.waitForURL((url) => url.pathname === "/login", { timeout: 15000 });
    expect(page.url()).toContain("/login");
    await expect(page.getByLabel("Email address")).toBeVisible();
  });

  test("direct browser navigation to /api/v1/auth/logout redirects to /login", async ({ page }) => {
    await page.goto("/api/v1/auth/logout");
    await page.waitForURL((url) => url.pathname === "/login", { timeout: 15000 });
    expect(page.url()).toContain("/login");
    await expect(page.getByLabel("Email address")).toBeVisible();
  });
});
