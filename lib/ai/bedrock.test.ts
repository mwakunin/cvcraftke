import { describe, expect, it } from "vitest";
import { parseJsonResponse } from "./bedrock";

describe("parseJsonResponse", () => {
  it("parses plain JSON", () => {
    expect(parseJsonResponse<{ a: number }>('{"a":1}')).toEqual({ a: 1 });
  });

  it("strips a ```json fence", () => {
    expect(parseJsonResponse('```json\n{"a":1}\n```')).toEqual({ a: 1 });
  });

  it("strips a bare ``` fence", () => {
    expect(parseJsonResponse('```\n{"a":1}\n```')).toEqual({ a: 1 });
  });

  it("recovers from a sentence of preamble", () => {
    expect(
      parseJsonResponse('Here is the analysis you asked for:\n{"a":1}')
    ).toEqual({ a: 1 });
  });

  it("recovers from trailing commentary", () => {
    expect(parseJsonResponse('{"a":1}\n\nLet me know if you need more.')).toEqual(
      { a: 1 }
    );
  });

  it("handles nested braces", () => {
    expect(
      parseJsonResponse('```json\n{"a":{"b":[1,2]},"c":"}"}\n```')
    ).toEqual({ a: { b: [1, 2] }, c: "}" });
  });

  it("throws on genuinely unparseable output", () => {
    expect(() => parseJsonResponse("I cannot help with that.")).toThrow(
      /not valid JSON/
    );
  });
});
