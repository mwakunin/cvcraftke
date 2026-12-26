import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  portfolioAddress,
  portfolioNameFromHost,
  portfolioUrl,
  suggestPortfolioName,
} from "./portfolio-url";

beforeEach(() => vi.stubEnv("NEXT_PUBLIC_APP_URL", "https://cvcraft.co.ke"));
afterEach(() => vi.unstubAllEnvs());

describe("without a portfolio domain", () => {
  beforeEach(() => vi.stubEnv("NEXT_PUBLIC_PORTFOLIO_DOMAIN", ""));

  it("puts portfolios under the app's own address", () => {
    expect(portfolioUrl("wanjiru")).toBe(
      "https://cvcraft.co.ke/portfolio/wanjiru"
    );
    expect(portfolioAddress("wanjiru")).toBe("cvcraft.co.ke/portfolio/wanjiru");
  });

  it("never reads a portfolio from the host", () => {
    expect(portfolioNameFromHost("wanjiru.cvcraft.co.ke")).toBeNull();
  });
});

describe("with a portfolio domain", () => {
  beforeEach(() => vi.stubEnv("NEXT_PUBLIC_PORTFOLIO_DOMAIN", "cvcraft.co.ke"));

  it("gives each portfolio its own host", () => {
    expect(portfolioUrl("wanjiru")).toBe("https://wanjiru.cvcraft.co.ke");
  });

  it("reads the name back from the host", () => {
    expect(portfolioNameFromHost("Wanjiru.cvcraft.co.ke")).toBe("wanjiru");
  });

  it.each([
    ["the app itself", "cvcraft.co.ke"],
    ["a reserved name", "www.cvcraft.co.ke"],
    ["more than one label", "a.wanjiru.cvcraft.co.ke"],
    ["another site", "wanjiru.example.com"],
    ["a lookalike", "wanjiru.notcvcraft.co.ke"],
    ["no host", null],
  ])("ignores %s", (_, host) => {
    expect(portfolioNameFromHost(host)).toBeNull();
  });

  it("works with a port, for local development", () => {
    vi.stubEnv("NEXT_PUBLIC_APP_URL", "http://localhost:3000");
    vi.stubEnv("NEXT_PUBLIC_PORTFOLIO_DOMAIN", "localhost:3000");
    expect(portfolioUrl("wanjiru")).toBe("http://wanjiru.localhost:3000");
    expect(portfolioNameFromHost("wanjiru.localhost:3000")).toBe("wanjiru");
    expect(portfolioNameFromHost("localhost:3000")).toBeNull();
  });
});

describe("suggestPortfolioName", () => {
  it.each([
    ["Wanjirũ Achieng", "wanjiruachieng"],
    ["jane.doe@example.com", "janedoe"],
    ["Jo", ""], // too short
    ["Admin", ""], // reserved
  ])("%s -> %s", (text, name) => {
    expect(suggestPortfolioName(text)).toBe(name);
  });
});
