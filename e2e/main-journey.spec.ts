import { readFile } from "node:fs/promises";
import { expect } from "@playwright/test";
import { read, squash } from "@/lib/test/pdf";
import {
  emailedLink,
  finishSignUp,
  NAME,
  newAddress,
  PASSWORD,
  sendSignUp,
  signIn,
  signUp,
  test,
} from "./test";

test("start a CV, sign up, finish it, and download it", async ({ page }) => {
  const email = newAddress();
  const job = "Finance Manager";
  const nameLine = page.getByLabel("Your name");
  const jobLine = page.getByLabel("Your job, or the one you want");

  await page.goto("/");
  await nameLine.fill(NAME);
  await jobLine.fill(job);
  await page.getByRole("link", { name: "Start my CV" }).first().click();
  await page.waitForURL("**/register");
  await expect(nameLine).toHaveValue(NAME);
  await expect(jobLine).toHaveValue(job);

  // An address with a mistake in it doesn't cost them what they have typed.
  await sendSignUp(page, `mistyped.${email}`);
  await page.getByRole("link", { name: "sign up again" }).click();
  await expect(nameLine).toHaveValue(NAME);
  await expect(jobLine).toHaveValue(job);
  await finishSignUp(page, email);
  await signIn(page, email, PASSWORD);

  await expect(jobLine).toHaveValue(job);
  await page.getByRole("link", { name: "Start my CV" }).click();

  const step = (name: string) =>
    expect(page.getByRole("heading", { level: 2, name })).toBeVisible();
  const next = () => page.getByRole("button", { name: "Next", exact: true }).click();

  await step("Template");
  await next();

  await step("Personal Info");
  await expect(page.getByLabel("Full Name")).toHaveValue(NAME);
  await expect(jobLine).toHaveValue(job);
  await expect(page.getByLabel("Email")).toHaveValue(email);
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
  await expect(page.getByLabel("CV Title")).toHaveValue(job);
  await page.getByLabel("CV Title").fill("Accountant CV");
  await page.getByRole("button", { name: "Save CV" }).click();

  await expect(
    page.getByRole("heading", { level: 1, name: "Accountant CV" })
  ).toBeVisible();

  const downloading = page.waitForEvent("download");
  await page.getByRole("link", { name: "Download PDF" }).click();
  const download = await downloading;
  expect(download.suggestedFilename()).toMatch(/\.pdf$/);

  const { text } = await read(await readFile(await download.path()));
  for (const piece of [
    NAME,
    job,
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
  await page.getByRole("button", { name: "Email me a link" }).click();
  await expect(page.getByRole("heading", { name: "Check your email" })).toBeVisible();

  await page.goto(await emailedLink(page, email, /reset/i));
  await page.getByLabel("New password", { exact: true }).fill("N3w-passw0rd");
  await page.getByRole("button", { name: "Save new password" }).click();
  await page.waitForURL("**/login");

  await signIn(page, email, "N3w-passw0rd");
});
