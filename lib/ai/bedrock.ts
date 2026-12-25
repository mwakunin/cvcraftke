// lib/ai/bedrock.ts
import {
  BedrockRuntimeClient,
  InvokeModelCommand,
} from "@aws-sdk/client-bedrock-runtime";

/**
 * Model IDs are Bedrock-flavoured: the first-party Anthropic ID with an
 * `anthropic.` provider prefix. Accounts that route through a cross-region
 * inference profile need a geo prefix instead (`us.anthropic.claude-opus-5`),
 * so the resolved ID is overridable via BEDROCK_MODEL_ID.
 */
export const MODELS = {
  DEFAULT: "anthropic.claude-opus-5",
  FAST: "anthropic.claude-haiku-4-5",
} as const;

export type ModelKey = keyof typeof MODELS;

/** Effort controls how much the model thinks before answering. */
export type Effort = "low" | "medium" | "high" | "xhigh" | "max";

export interface GenerateTextOptions {
  model?: ModelKey;
  /** Hard ceiling on output tokens. Covers thinking + response text. */
  maxTokens?: number;
  system?: string;
  effort?: Effort;
}

export interface GenerateTextResult {
  text: string;
  inputTokens: number;
  outputTokens: number;
  modelId: string;
}

const client = new BedrockRuntimeClient({
  region: process.env.AWS_REGION ?? "us-east-1",
});

function resolveModelId(key: ModelKey = "DEFAULT"): string {
  return process.env.BEDROCK_MODEL_ID ?? MODELS[key];
}

/**
 * Single-turn text generation against Claude on Bedrock.
 *
 * Note: `temperature`/`top_p`/`top_k` are rejected by current Claude models —
 * use `effort` to trade off depth against cost instead.
 */
export async function generateText(
  prompt: string,
  options: GenerateTextOptions = {}
): Promise<GenerateTextResult> {
  const { model = "DEFAULT", maxTokens = 2000, system, effort } = options;
  const modelId = resolveModelId(model);

  const body: Record<string, unknown> = {
    anthropic_version: "bedrock-2023-05-31",
    max_tokens: maxTokens,
    messages: [{ role: "user", content: [{ type: "text", text: prompt }] }],
  };

  if (system) body.system = system;
  if (effort) body.output_config = { effort };

  const response = await client.send(
    new InvokeModelCommand({
      modelId,
      contentType: "application/json",
      accept: "application/json",
      body: JSON.stringify(body),
    })
  );

  if (!response.body) {
    throw new Error(`Bedrock returned an empty body for model ${modelId}`);
  }

  const payload = JSON.parse(new TextDecoder().decode(response.body));

  if (payload.stop_reason === "refusal") {
    throw new Error("The model declined to answer this request.");
  }

  // Content is a block list; thinking blocks carry no text, so join text blocks.
  const text: string = (payload.content ?? [])
    .filter((block: { type: string }) => block.type === "text")
    .map((block: { text: string }) => block.text)
    .join("")
    .trim();

  if (!text) {
    throw new Error(
      `Bedrock returned no text (stop_reason: ${payload.stop_reason ?? "unknown"})`
    );
  }

  return {
    text,
    inputTokens: payload.usage?.input_tokens ?? 0,
    outputTokens: payload.usage?.output_tokens ?? 0,
    modelId,
  };
}

/**
 * Parse a JSON object out of a model response. Models sometimes wrap JSON in a
 * markdown fence or add a sentence of preamble, both of which break JSON.parse,
 * so fall back to extracting the outermost braces before giving up.
 */
export function parseJsonResponse<T>(raw: string): T {
  const fenced = raw.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
  const candidate = fenced ? fenced[1] : raw;

  try {
    return JSON.parse(candidate) as T;
  } catch {
    const start = candidate.indexOf("{");
    const end = candidate.lastIndexOf("}");

    if (start !== -1 && end > start) {
      return JSON.parse(candidate.slice(start, end + 1)) as T;
    }

    throw new Error("Model response was not valid JSON");
  }
}
