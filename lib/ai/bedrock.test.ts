import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const send = vi.hoisted(() => vi.fn());
vi.mock("@aws-sdk/client-bedrock-runtime", () => ({
  BedrockRuntimeClient: class {
    send = send;
  },
  InvokeModelCommand: class {
    constructor(public input: { modelId: string; body: string }) {}
  },
}));

import { generateText, MODELS, parseJsonResponse } from "./bedrock";

const reply = (payload: object) =>
  send.mockResolvedValue({
    body: new TextEncoder().encode(JSON.stringify(payload)),
  });
const sent = () => send.mock.lastCall?.[0].input;

beforeEach(() => {
  vi.stubEnv("BEDROCK_MODEL_ID", "");
  reply({
    content: [
      { type: "thinking", thinking: "" },
      { type: "text", text: " Hello " },
    ],
    usage: { input_tokens: 3, output_tokens: 2 },
  });
});
afterEach(() => vi.unstubAllEnvs());

describe("asking the model", () => {
  it("returns the text and what it cost, without the thinking", async () => {
    expect(await generateText("Hi", { maxTokens: 50, effort: "low" })).toEqual({
      text: "Hello",
      inputTokens: 3,
      outputTokens: 2,
      modelId: MODELS.DEFAULT,
    });
    const body = JSON.parse(sent().body);
    expect(body).toMatchObject({
      max_tokens: 50,
      output_config: { effort: "low" },
    });
    // Current models refuse a request that has any of these.
    for (const name of ["temperature", "top_p", "top_k"]) {
      expect(body).not.toHaveProperty(name);
    }
  });

  it("uses BEDROCK_MODEL_ID, unless it is left blank as in .env.example", async () => {
    vi.stubEnv("BEDROCK_MODEL_ID", "us.anthropic.claude-opus-5");
    await generateText("Hi");
    expect(sent().modelId).toBe("us.anthropic.claude-opus-5");

    vi.stubEnv("BEDROCK_MODEL_ID", "");
    await generateText("Hi");
    expect(sent().modelId).toBe(MODELS.DEFAULT);
  });

  it("fails when the model declines or says nothing", async () => {
    reply({ stop_reason: "refusal", content: [] });
    await expect(generateText("Hi")).rejects.toThrow(/declined/);

    reply({ stop_reason: "max_tokens", content: [{ type: "thinking" }] });
    await expect(generateText("Hi")).rejects.toThrow(/no text.*max_tokens/);
  });
});

it("finds the JSON in whatever the model wrapped it in", () => {
  for (const raw of [
    '{"a":1}',
    '```json\n{"a":1}\n```',
    'Here you are:\n{"a":1}\nAnything else?',
  ]) {
    expect(parseJsonResponse(raw)).toEqual({ a: 1 });
  }
  expect(() => parseJsonResponse("No JSON here")).toThrow();
});
