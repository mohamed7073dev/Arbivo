import { expect, test } from "@playwright/test";

const PUBLIC_PAGES = [
  ["/", "Find the value others miss."],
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

test("example data is labeled on the home page", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("Example opportunity")).toBeVisible();
  await expect(page.getByText(/Not a live listing/)).toBeVisible();
});

test("home page presents sections in order and labels planned features", async ({ page }) => {
  await page.goto("/");
  const headings = await page.getByRole("heading", { level: 2 }).allTextContents();
  const order = [
    "Everything you need for your next flip.",
    "Don't just take our word for it.",
    "More than just finding deals.",
    "Your niche. Your advantage.",
    "Three steps to a smarter flip.",
    "Pick the categories you flip.",
    "Questions, answered honestly.",
    "Your next opportunity is out there.",
  ];
  const positions = order.map((h) => headings.indexOf(h));
  expect(positions.every((p) => p >= 0)).toBe(true);
  expect([...positions].sort((a, b) => a - b)).toEqual(positions);
  await expect(page.getByText("Coming soon").first()).toBeVisible();
});

test("interactive profit demo recalculates with the shared calculator", async ({ page }) => {
  await page.goto("/#demo");
  const profit = page.getByTestId("demo-net-profit");
  // Defaults: 420 − 55.65 fees − 18 − 310
  await expect(profit).toContainText("$36.35");
  await page.getByLabel("Purchase price").fill("200");
  await expect(profit).toContainText("$146.35");
  await expect(page.getByTestId("demo-roi")).toContainText("67.13%");
  await page.getByLabel("Selling fee").fill("150");
  await expect(page.getByText(/must be between 0 and 100/)).toBeVisible();
  await page.getByRole("button", { name: "Reset example" }).click();
  await expect(profit).toContainText("$36.35");
  await expect(page.getByRole("link", { name: /Create a free account to save/ })).toHaveAttribute(
    "href",
    "/register",
  );
});

test("FAQ is an accessible accordion", async ({ page }) => {
  await page.goto("/faq");
  const trigger = page.getByRole("button", { name: "Are profits guaranteed?" });
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
  await trigger.click();
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByText(/Arbivo is not financial advice/)).toBeVisible();
});

test("pricing shows all four plans and no paid checkout", async ({ page }) => {
  await page.goto("/pricing");
  for (const name of ["Preview", "Starter", "Pro", "Elite"]) {
    await expect(page.getByRole("heading", { level: 3, name, exact: true })).toBeVisible();
  }
  await expect(page.getByRole("button", { name: "Available at launch" }).first()).toBeDisabled();
  const table = page.getByRole("table");
  await expect(table).toBeHidden();
  await page.getByText("Compare all plan features").click();
  await expect(table).toBeVisible();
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
