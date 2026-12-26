// What a page must get right whatever it says: it fits a small phone, it can be
// read and used by everyone, and it doesn't wait for scripts to appear.
import AxeBuilder from "@axe-core/playwright";
import { expect, type Page } from "@playwright/test";
import { SAMPLE_CV } from "@/lib/sample-cv";
import { APP_URL } from "./settings";
import {
  givePremium,
  NAME,
  newAddress,
  PASSWORD,
  signIn,
  signUp,
  test,
} from "./test";

// The narrowest phone in common use.
test.use({ viewport: { width: 360, height: 740 }, isMobile: true });

/** Development tools, and the drawing of a CV, whose colour is the owner's choice. */
const NOT_CHECKED = ["nextjs-portal", "[data-cv-preview]"];

async function expectGoodPage(page: Page) {
  const tooWide = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth
  );
  expect.soft(tooWide, `${page.url()} scrolls sideways`).toBeLessThanOrEqual(0);

  const axe = new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]);
  for (const part of NOT_CHECKED) axe.exclude(part);
  const { violations } = await axe.analyze();
  expect
    .soft(
      violations.flatMap(({ id, nodes }) =>
        nodes.map((node) => `${id}: ${node.html}\n${node.failureSummary}`)
      ),
      page.url()
    )
    .toEqual([]);
}

test("public pages", async ({ page }) => {
  for (const path of [
    "/",
    "/terms",
    "/register",
    "/login",
    "/forgot-password",
    "/verify-email",
    "/reset-password?token=made-up",
    "/delete-account?token=made-up",
  ]) {
    await page.goto(path);
    await expectGoodPage(page);
  }

  // The header's links work from any page that has it.
  await page.goto("/terms");
  const links = page.getByRole("navigation", { name: "Main" });
  await links.getByRole("link", { name: "Prices" }).click();
  await page.waitForURL("**/#prices");
  await expect(page.locator("#prices")).toBeInViewport();
});

test("the landing page as it is sent", async ({ page }) => {
  const html = await (await page.request.get("/")).text();
  expect(html).toContain("<h1");
  // Anything that fades in is invisible until every script has loaded.
  expect(html).not.toContain("opacity:0");

  const picture = html.match(/property="og:image" content="([^"]*)"/)?.[1];
  expect(picture).toMatch(new RegExp(`^${APP_URL}/`));
  const response = await page.request.get(picture!);
  expect(response.headers()["content-type"]).toBe("image/png");
  // WhatsApp leaves out a picture much bigger than this.
  expect((await response.body()).length).toBeLessThan(600_000);
});

test("signed-in pages", async ({ page }) => {
  const email = `a.long.address.that.will.not.fit.${newAddress()}`;
  await signUp(page, email);
  await signIn(page, email, PASSWORD);
  await expect(page.getByRole("link", { name: "Start my CV" })).toBeVisible();
  await expectGoodPage(page);

  // On a laptop the form scrolls beside the preview, and the page doesn't.
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto("/dashboard/cvs/new");
  await expect(
    page.getByRole("button", { name: "Next", exact: true })
  ).toBeInViewport({ ratio: 1 });
  await expect(page.getByText("Live Preview")).toBeInViewport();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollHeight - window.innerHeight
    )
  ).toBeLessThanOrEqual(0);

  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("/dashboard/cvs/new");
  const steps = [
    "Template",
    "Personal Info",
    "Summary",
    "Experience",
    "Education",
    "Skills",
    "Review",
  ];
  for (const name of steps) {
    const heading = page.getByRole("heading", { level: 2, name });
    await expect(heading).toBeInViewport();
    await expectGoodPage(page);

    // Both ways on are in reach without scrolling, however long the step is.
    const forward = name === "Review" ? "Save CV" : "Next";
    for (const button of [forward, "Previous"]) {
      await expect(
        page.getByRole("button", { name: button, exact: true })
      ).toBeInViewport({ ratio: 1 });
    }
    if (name !== "Review") {
      await page.getByRole("button", { name: "Next", exact: true }).click();
    }
  }

  // An empty CV isn't praised, and can't be saved.
  await expect(page.getByText("Add your education")).toBeVisible();
  await page.getByRole("button", { name: "Save CV" }).click();
  await expect(
    page.getByRole("heading", { level: 2, name: "Personal Info" })
  ).toBeInViewport();
  await expect(page.getByLabel("Full Name")).toHaveValue(NAME);
  await expect(page.getByLabel("Email")).toHaveValue(email);
  await page.getByLabel("Phone").fill("+254712345678");
  await page.getByLabel("Location").fill("Nairobi, Kenya");

  // A box with a mistake in it stops the CV being saved, so it says which.
  await page.getByLabel("Website").fill("example.com");
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await page.getByRole("button", { name: "Save and exit" }).click();
  const mistake = "Enter a full address, starting with https://";
  await expect(page.getByText(`Website/Portfolio: ${mistake}`)).toBeVisible();
  await expect(page.getByText(mistake, { exact: true })).toBeVisible();
  await page.getByLabel("Website").fill("https://example.com");

  await page.getByRole("button", { name: "Save and exit" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "My CV" })).toBeVisible();
  await page.waitForURL(/\/dashboard\/cvs\/[0-9a-f-]{36}$/);

  for (const path of [
    "/dashboard",
    "/dashboard/cover-letters",
    "/dashboard/cover-letters/new",
    "/dashboard/portfolios",
    "/dashboard/subscription",
    "/dashboard/analytics",
    "/account",
    "/profile",
    "/settings",
    "/delete-account?token=made-up",
  ]) {
    await page.goto(path);
    await expectGoodPage(page);
  }

  // The dashboard leads to the part of the CV that is still missing.
  await page.goto("/dashboard");
  await page.getByRole("link", { name: "Write summary" }).click();
  await expect(
    page.getByRole("heading", { level: 2, name: "Summary" })
  ).toBeInViewport();

  await page.goto("/dashboard");
  const tabs = page.getByRole("navigation", { name: "Main" });
  await tabs.getByRole("link", { name: "Account" }).click();
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page.getByRole("link", { name: "Sign in" })).toBeVisible();

  // Signing in goes on to the page they were after.
  await page.goto("/settings");
  await page.waitForURL("**/login?callbackUrl=%2Fsettings");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await page.waitForURL("**/settings");
});

test("a website, and changing it in two tabs", async ({ page, context }) => {
  const email = newAddress();
  await signUp(page, email);
  await signIn(page, email, PASSWORD);
  await givePremium(page, email);
  const cv = await page.request.post("/api/cv", {
    data: {
      ...SAMPLE_CV,
      templateId: "classic-professional",
      accentColor: "#3b82f6",
    },
  });
  expect(cv.status()).toBe(201);

  await page.goto("/dashboard/portfolios/new");
  // Publishing puts a phone number within anyone's reach, so it says so.
  await expect(page.getByText("Visitors can download your CV")).toBeVisible();
  await expectGoodPage(page);
  const name = `wanjiru-${Date.now()}`;
  await page.getByLabel("Address").fill(name);
  await page.getByRole("button", { name: "Publish", exact: true }).click();
  await page.waitForURL(/\/dashboard\/portfolios\/(?!new$)[\w-]+$/);
  await expectGoodPage(page);

  const other = await context.newPage();
  await other.goto(page.url());
  await other.getByRole("tab", { name: "Features" }).click();
  await other.getByLabel("CV download").uncheck();
  await other.getByRole("button", { name: "Save changes" }).click();
  await expect(other.getByText("Saved", { exact: true })).toBeVisible();

  // The first tab still shows the download as on. Saving there mustn't bring it back.
  await page.getByRole("tab", { name: "Design" }).click();
  await page.getByRole("radio", { name: "Minimal" }).check();
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("Saved", { exact: true })).toBeVisible();

  await page.goto(`/portfolio/${name}`);
  await expect(
    page.getByRole("heading", { name: SAMPLE_CV.personalInfo.fullName })
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "Send a message" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Download CV" })).toHaveCount(0);
  await expectGoodPage(page);
});
