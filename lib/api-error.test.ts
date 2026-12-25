import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";

const captureException = vi.hoisted(() => vi.fn());
vi.mock("@sentry/nextjs", () => ({ captureException }));

import { Errors, handleApiError, validateBody } from "./api-error";
import { cvSchema } from "./validations/cv";

const answer = async (error: unknown) => {
  const response = handleApiError(error);
  return { status: response.status, ...(await response.json()) };
};
const failure = (schema: z.ZodType, value: unknown) =>
  schema.safeParse(value).error;

beforeEach(() => {
  captureException.mockClear();
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => vi.restoreAllMocks());

describe("handleApiError", () => {
  it("passes on a message we wrote for the user", async () => {
    const schema = z.object({ email: z.email("Invalid email address") });
    expect(await answer(failure(schema, { email: "x" }))).toMatchObject({
      status: 400,
      error: "Invalid email address",
    });
  });

  it("names the field instead of showing Zod's own wording", async () => {
    const error = failure(cvSchema, {
      title: "CV",
      templateId: "classic-professional",
      accentColor: "#3b82f6",
    });
    expect((await answer(error)).error).toBe(
      "Check the personal info and try again"
    );
  });

  it("recognises a duplicate behind Drizzle's wrapper", async () => {
    const error = new Error("Failed query: insert into …", {
      cause: Object.assign(new Error("duplicate key"), { code: "23505" }),
    });
    expect(await answer(error)).toMatchObject({ status: 409 });
  });

  it("reports faults to Sentry but not refusals", async () => {
    await answer(Errors.NotFound("CV"));
    await answer(failure(z.string(), 1));
    expect(captureException).not.toHaveBeenCalled();

    expect((await answer(new Error("secret detail"))).error).not.toContain(
      "secret"
    );
    expect(captureException).toHaveBeenCalledOnce();
  });

  it("treats an unreadable body as a bad request", async () => {
    const request = new Request("https://app.test", {
      method: "POST",
      body: "{",
    });
    const error = await validateBody(request, z.object({})).catch((e) => e);
    expect(await answer(error)).toMatchObject({ status: 400 });
  });
});
