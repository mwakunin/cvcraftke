import { expect, it } from "vitest";
import { returnTo } from "./return-to";

it("goes back to the page that was asked for", () => {
  for (const page of [
    "/account",
    "/dashboard/cvs/6f1f4a0e-2c1b-4c57-9d2f-0b6f5a4f3c11/edit?step=education",
  ]) {
    expect(returnTo(page)).toBe(page);
  }
});

it("goes to the dashboard rather than to another site", () => {
  for (const elsewhere of [
    undefined,
    "",
    ["/account", "/settings"],
    "account",
    "https://example.com",
    "//example.com",
    "/\\example.com",
    "/\t/example.com",
    "/%2f/example.com",
    "/account\n",
    "javascript:alert(1)",
  ]) {
    expect(returnTo(elsewhere)).toBe("/dashboard");
  }
});
