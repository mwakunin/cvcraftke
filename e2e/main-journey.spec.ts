import { readFile } from "node:fs/promises";
import { expect, test, type Page } from "@playwright/test";
import { read, squash } from "@/lib/test/pdf";
import { STAND_INS_URL } from "./settings";
import type { Email } from "./stand-ins";

const PASSWORD = "Passw0rd!";

/** A new address each time, so a retry doesn't find the last run's account. */
const newAddress = () => `wanjiru.${Date.now()}@example.com`;

/** The link in the newest email to this address with this subject. */
async function emailedLink(page: Page, to: string, subject: RegExp) {
  let link: string | undefined;
  await expect(async () => {
    const inbox: Email[] = await (
      await page.request.get(`${STAND_INS_URL}/inbox`)
    ).json();
    const email = inbox.findLast((e) => e.to === to && subject.test(e.subject));
    link = email?.html.match(/href="([^"]*\/api\/auth\/[^"]*)"/)?.[1];
    expect(link).toBeTruthy();
  }).toPass();
  return link!.replaceAll("&amp;", "&");
}

async function signUp(page: Page, email: string) {
  await page.goto("/register");
  await page.getByLabel("Full Name").fill("Wanjiru Kamau");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
  await page.getByLabel("Confirm Password").fill(PASSWORD);
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Create Account" }).click();
  await expect(page.getByRole("heading", { name: "Check your email" })).toBeVisible();

  await page.goto(await emailedLink(page, email, /verify/i));
}

async function signIn(page: Page, email: string, password: string) {
  await page.goto("/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign In", exact: true }).click();
  await page.waitForURL("**/dashboard");
}

// An error in the browser fails the test even if the page still looks right.
let browserErrors: string[];
test.beforeEach(({ page }) => {
  browserErrors = [];
  page.on("pageerror", (error) => browserErrors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") browserErrors.push(message.text());
  });
});
test.afterEach(() => expect(browserErrors).toEqual([]));

test("sign up, build a CV, and download it", async ({ page }) => {
  const email = newAddress();
  await signUp(page, email);
  await signIn(page, email, PASSWORD);

  await page.goto("/dashboard/cvs");
  await page.getByRole("link", { name: /create/i }).first().click();

  const step = (name: string) =>
    expect(page.getByRole("heading", { level: 2, name })).toBeVisible();
  const next = () => page.getByRole("button", { name: "Next", exact: true }).click();

  await step("Template");
  await next();

  await step("Personal Info");
  await page.getByLabel("Full Name").fill("Wanjiru Kamau");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Phone").fill("+254712345678");
  await page.getByLabel("Location").fill("Nairobi, Kenya");
  // This step once redrew itself without end. React takes a moment to say so.
  await page.waitForTimeout(2_000);
  await next();

  await step("Summary");
  await page
    .getByLabel("Professional Summary")
    .fill("Accountant with six years in retail.");
  await next();

  await step("Experience");
  await page.getByRole("button", { name: "Add Experience" }).click();
  await page.getByLabel("Position").fill("Senior Accountant");
  await page.getByLabel("Company").fill("Tuskys Supermarkets");
  await page.getByLabel("Start Date").fill("2021-03");
  await page.getByLabel("I currently work here").check();
  await page
    .getByLabel("Description")
    .fill("Closed the monthly books for 12 branches.");
  await page.getByRole("button", { name: "Save Experience" }).click();
  await next();

  await step("Education");
  await page.getByRole("button", { name: "Add Education" }).click();
  await page.getByLabel("Institution").fill("University of Nairobi");
  await page.getByLabel("Degree").fill("Bachelor of Commerce");
  await page.getByLabel("Field").fill("Accounting");
  await page.getByLabel("Start Year").fill("2015");
  await page.getByLabel("End Year").fill("2019");
  await page.getByRole("button", { name: "Save Education" }).click();
  await next();

  await step("Skills");
  await page.getByPlaceholder(/JavaScript, Python/).fill("QuickBooks");
  await page.getByPlaceholder(/JavaScript, Python/).press("Enter");
  await page.getByText("+ SQL", { exact: true }).click();
  await page.getByText("+ Leadership", { exact: true }).click();
  await next();

  await step("Review");
  await page.getByLabel("CV Title").fill("Accountant CV");
  await page.getByRole("button", { name: "Publish CV" }).click();

  await expect(
    page.getByRole("heading", { level: 1, name: "Accountant CV" })
  ).toBeVisible();

  const downloading = page.waitForEvent("download");
  await page.getByRole("link", { name: "Download PDF" }).click();
  const download = await downloading;
  expect(download.suggestedFilename()).toMatch(/\.pdf$/);

  const { text } = await read(await readFile(await download.path()));
  for (const piece of [
    "Wanjiru Kamau",
    email,
    "+254712345678",
    "Accountant with six years in retail.",
    "Senior Accountant",
    "Tuskys Supermarkets",
    "Closed the monthly books for 12 branches.",
    "University of Nairobi",
    "Bachelor of Commerce",
    "QuickBooks",
    "SQL",
    "Leadership",
    "CVCraft Free", // the free plan's watermark
  ]) {
    expect(text).toContain(squash(piece));
  }
});

test("replace a forgotten password", async ({ page }) => {
  const email = newAddress();
  await signUp(page, email);

  await page.goto("/login");
  await page.getByRole("link", { name: "Forgot password?" }).click();
  await page.waitForURL("**/forgot-password");
  await page.getByLabel("Email").fill(email);
  await page.getByRole("button", { name: "Send Reset Link" }).click();
  await expect(page.getByRole("heading", { name: "Check your email" })).toBeVisible();

  await page.goto(await emailedLink(page, email, /reset/i));
  await page.getByLabel("New Password", { exact: true }).fill("N3w-passw0rd");
  await page.getByLabel("Confirm New Password").fill("N3w-passw0rd");
  await page.getByRole("button", { name: "Reset Password" }).click();
  await page.waitForURL("**/login");

  await signIn(page, email, "N3w-passw0rd");
});
