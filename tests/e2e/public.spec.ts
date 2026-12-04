import { expect, test } from "@playwright/test";

const PUBLIC_PAGES = [
  ["/", "Find your next profitable flip."],
  ["/features", "Features"],
  ["/how-it-works", "How It Works"],
  ["/pricing", "Pricing"],
  ["/faq", "Frequently asked questions"],
  ["/contact", "Contact"],
  ["/privacy", "Privacy Policy"],
  ["/terms", "Terms of Service"],
  ["/login", "Welcome back"],
  ["/register", "Create your account"],
  ["/forgot-password", "Reset your password"],
] as const;

for (const [path, heading] of PUBLIC_PAGES) {
  test(`renders ${path}`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1, name: heading })).toBeVisible();
    expect(errors).toEqual([]);
  });
}

test("demonstration data is labeled on the home page", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText(/demonstration data/i).first()).toBeVisible();
});

test("pricing shows all four plans and no paid checkout", async ({ page }) => {
  await page.goto("/pricing");
  for (const name of ["Preview", "Starter", "Pro", "Elite"]) {
    await expect(page.getByRole("heading", { level: 3, name, exact: true })).toBeVisible();
  }
  await expect(page.getByRole("button", { name: "Available at launch" }).first()).toBeDisabled();
});

test("legal pages are marked as drafts", async ({ page }) => {
  await page.goto("/terms");
  await expect(page.getByText(/Draft placeholder — not legally binding/)).toBeVisible();
});

test("protected routes redirect to login", async ({ page }) => {
  await page.goto("/dashboard/settings");
  await expect(page).toHaveURL(/\/login\?next=%2Fdashboard%2Fsettings/);
});

test("registration form validates input", async ({ page }) => {
  test.skip(!process.env.E2E_SUPABASE, "requires a Supabase project (set E2E_SUPABASE=1)");
  await page.goto("/register");
  await page.fill("#displayName", "Test");
  await page.fill("#email", "not-an-email");
  await page.fill("#password", "short");
  await page.fill("#confirmPassword", "other");
  await page.getByRole("button", { name: "Create free account" }).click();
  await expect(page.getByText("Enter a valid email address.")).toBeVisible();
});

test("security headers are set", async ({ request }) => {
  const res = await request.get("/");
  expect(res.headers()["x-frame-options"]).toBe("DENY");
  expect(res.headers()["x-content-type-options"]).toBe("nosniff");
  expect(res.headers()["x-powered-by"]).toBeUndefined();
});

test("mobile navigation opens", async ({ page, isMobile }) => {
  test.skip(!isMobile, "mobile only");
  await page.goto("/");
  await page.getByRole("button", { name: "Open menu" }).click();
  await expect(page.getByRole("navigation", { name: "Mobile" })).toBeVisible();
});
