import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  forgetStartDetails,
  keepStartDetails,
  readStartDraft,
  resumeStartDetails,
  saveStartDraft,
  startDetailsFor,
} from "./start-details";

const NONE = { name: "", job: "" };
const WANJIRU = { name: "Wanjirũ Kamau", job: "Accountant" };
const EMAIL = "wanjiru@example.com";

function storage() {
  const items = new Map<string, string>();
  return {
    items,
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => void items.set(key, value),
    removeItem: (key: string) => void items.delete(key),
  };
}

let browser: ReturnType<typeof storage>;
const openTab = () =>
  vi.stubGlobal("window", { sessionStorage: storage(), localStorage: browser });

beforeEach(() => {
  browser = storage();
  openTab();
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe("the name and job typed before signing up", () => {
  it("reach the sign-up page, and the first CV from another tab", () => {
    saveStartDraft(WANJIRU);
    expect(readStartDraft()).toEqual(WANJIRU);

    keepStartDetails(EMAIL, WANJIRU);
    openTab();
    expect(startDetailsFor("Wanjiru@Example.com")).toEqual(WANJIRU);
  });

  it("aren't shown to the next person in the same tab", () => {
    saveStartDraft(WANJIRU);
    keepStartDetails(EMAIL, WANJIRU);

    expect(readStartDraft()).toEqual(NONE);
    expect(startDetailsFor("otieno@example.com")).toEqual(NONE);
  });

  it("come back for someone who mistyped their address", () => {
    keepStartDetails("wanjiru@example.con", WANJIRU);
    resumeStartDetails();
    expect(readStartDraft()).toEqual(WANJIRU);
  });

  it("are thrown away after a week, whoever visits next", () => {
    vi.useFakeTimers();
    keepStartDetails(EMAIL, WANJIRU);
    vi.advanceTimersByTime(6 * 24 * 60 * 60 * 1000);
    expect(startDetailsFor(EMAIL)).toEqual(WANJIRU);

    vi.advanceTimersByTime(24 * 60 * 60 * 1000);
    readStartDraft();
    expect(browser.items.size).toBe(0);
  });

  it("are gone from this browser once they are forgotten", () => {
    keepStartDetails(EMAIL, WANJIRU);
    saveStartDraft(WANJIRU);
    forgetStartDetails();
    expect(startDetailsFor(EMAIL)).toEqual(NONE);
    expect(browser.items.size).toBe(0);
  });

  it("are simply empty where storage is switched off", () => {
    vi.stubGlobal("window", {
      get sessionStorage() {
        throw new Error("denied");
      },
      get localStorage() {
        throw new Error("denied");
      },
    });
    keepStartDetails(EMAIL, WANJIRU);
    expect(startDetailsFor(EMAIL)).toEqual(NONE);
  });
});
