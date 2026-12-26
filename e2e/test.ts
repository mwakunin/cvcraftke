import { expect, test as base, type Page } from "@playwright/test";
import { STAND_INS_URL } from "./settings";
import type { Email } from "./stand-ins";

export const NAME = "Wanjiru Kamau";
export const PASSWORD = "Passw0rd!";

/** An error in the browser fails a test even if the page still looks right. */
export const test = base.extend<{ browserErrors: void }>({
  browserErrors: [
    async ({ page }, use) => {
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      page.on("console", (message) => {
        if (message.type() === "error") errors.push(message.text());
      });
      await use();
      expect(errors).toEqual([]);
    },
    { auto: true },
  ],
});

/** A new address each time, so a retry doesn't find the last run's account. */
export const newAddress = () => `wanjiru.${Date.now()}@example.com`;

/** The link in the newest email to this address with this subject. */
export async function emailedLink(page: Page, to: string, subject: RegExp) {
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

export async function signUp(page: Page, email: string) {
  await page.goto("/register");
  await page.getByLabel("Your name").fill(NAME);
  await finishSignUp(page, email);
}

/** From a sign-up page that already has their name on it. */
export async function finishSignUp(page: Page, email: string) {
  await sendSignUp(page, email);
  await page.goto(await emailedLink(page, email, /verify/i));
}

export async function sendSignUp(page: Page, email: string) {
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.getByRole("heading", { name: "Check your email" })).toBeVisible();
}

export async function signIn(page: Page, email: string, password: string) {
  await page.goto("/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await page.waitForURL("**/dashboard");
}

/** Premium, without the payment. */
export async function givePremium(page: Page, email: string) {
  const response = await page.request.post(
    `${STAND_INS_URL}/api.stand-in.invalid/sql`,
    {
      data: {
        query: `INSERT INTO subscriptions (user_id, tier) SELECT id, 'premium' FROM "user" WHERE email = $1`,
        params: [email],
      },
    }
  );
  expect(response.ok()).toBe(true);
}
