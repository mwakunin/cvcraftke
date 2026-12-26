import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const getSession = vi.hoisted(() => vi.fn());
vi.mock("@/lib/auth/auth", () => ({ auth: { api: { getSession } } }));

import { proxy } from "./proxy";

const visit = async (url: string) => {
  const response = await proxy(
    new NextRequest(url, { headers: { host: new URL(url).host } })
  );
  return {
    redirect: response.headers.get("location"),
    rewrite: response.headers.get("x-middleware-rewrite"),
  };
};

beforeEach(() => {
  getSession.mockReset().mockResolvedValue(null);
  vi.stubEnv("NEXT_PUBLIC_APP_URL", "https://cvcraft.co.ke");
  vi.stubEnv("NEXT_PUBLIC_PORTFOLIO_DOMAIN", "cvcraft.co.ke");
});
afterEach(() => vi.unstubAllEnvs());

describe("on a portfolio's own address", () => {
  it("shows the portfolio", async () => {
    expect(await visit("https://wanjiru.cvcraft.co.ke/")).toEqual({
      redirect: null,
      rewrite: "https://wanjiru.cvcraft.co.ke/portfolio/wanjiru",
    });
  });

  it("never serves our login or dashboard there", async () => {
    for (const path of ["/login", "/dashboard", "/portfolio/someone-else"]) {
      expect(await visit(`https://wanjiru.cvcraft.co.ke${path}`)).toEqual({
        redirect: null,
        rewrite: `https://wanjiru.cvcraft.co.ke/portfolio/wanjiru${path}`,
      });
    }
  });
});

describe("on our own address", () => {
  it("leaves public pages alone, without looking up a session", async () => {
    for (const path of ["/", "/portfolio/wanjiru", "/privacy", "/dashboards"]) {
      expect(await visit(`https://cvcraft.co.ke${path}`)).toEqual({
        redirect: null,
        rewrite: null,
      });
    }
    expect(getSession).not.toHaveBeenCalled();
  });

  it("sends signed-out visitors from private pages to login", async () => {
    for (const [path, encoded] of [
      ["/dashboard/cvs", "%2Fdashboard%2Fcvs"],
      ["/account", "%2Faccount"],
      ["/dashboard/cvs/1/edit?step=skills", "%2Fdashboard%2Fcvs%2F1%2Fedit%3Fstep%3Dskills"],
    ]) {
      expect((await visit(`https://cvcraft.co.ke${path}`)).redirect).toBe(
        `https://cvcraft.co.ke/login?callbackUrl=${encoded}`
      );
    }
  });

  it("sends signed-in users past login, but lets them set a password", async () => {
    getSession.mockResolvedValue({ user: { id: "user-1" } });
    expect((await visit("https://cvcraft.co.ke/login")).redirect).toBe(
      "https://cvcraft.co.ke/dashboard"
    );
    expect(
      (await visit("https://cvcraft.co.ke/reset-password?token=t")).redirect
    ).toBeNull();
  });
});
