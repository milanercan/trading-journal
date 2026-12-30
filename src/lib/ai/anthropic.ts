// Server only: reads ANTHROPIC_API_KEY. Never import this from a client component.
import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import type { z } from "zod";

export const REVIEW_MODEL = "claude-sonnet-5-6";

export interface Completion<T> {
  output: T;
  model: string;
  inputTokens: number;
  outputTokens: number;
}

/** An error whose message can be shown to the user as it is. */
export class AiError extends Error {}

export function isAiConfigured(): boolean {
  return Boolean(process.env.ANTHROPIC_API_KEY);
}

/** Sends exactly one request, so one click never costs more than one request. */
export async function complete<Schema extends z.ZodType>({
  system,
  prompt,
  schema,
}: {
  system: string;
  prompt: string;
  schema: Schema;
}): Promise<Completion<z.infer<Schema>>> {
  const client = new Anthropic({ maxRetries: 0, timeout: 4 * 60 * 1000 });

  try {
    const response = await client.messages.create({
      model: REVIEW_MODEL,
      max_tokens: 16000,
      system,
      messages: [{ role: "user", content: prompt }],
      output_config: { effort: "medium", format: zodOutputFormat(schema) },
    });

    if (response.stop_reason === "refusal") {
      throw new AiError("Claude declined to review these trades.");
    }
    if (response.stop_reason !== "end_turn") {
      throw new AiError("Claude's answer was incomplete. Please try again.");
    }
    // Not messages.parse(): it fails on cut-off JSON before the stop reason can be checked.
    const text = response.content.findLast((block) => block.type === "text")?.text ?? "";
    return {
      output: schema.parse(JSON.parse(text)),
      model: response.model,
      inputTokens: response.usage.input_tokens,
      outputTokens: response.usage.output_tokens,
    };
  } catch (error) {
    if (error instanceof AiError) throw error;
    if (error instanceof Anthropic.AuthenticationError) {
      throw new AiError("Anthropic rejected the API key. Check ANTHROPIC_API_KEY in .env.local.");
    }
    if (error instanceof Anthropic.RateLimitError) {
      throw new AiError("Anthropic's rate limit is reached. Try again in a few minutes.");
    }
    if (error instanceof Anthropic.APIConnectionError) {
      throw new AiError("Couldn't reach Anthropic, or it took too long. Please try again.");
    }
    if (error instanceof Anthropic.APIError) {
      console.error("Anthropic request failed:", error.status, error.message);
      throw new AiError(
        error.status !== undefined && error.status >= 500
          ? "Anthropic is having problems right now. Try again in a few minutes."
          : `Anthropic rejected the request: ${error.message}`,
      );
    }
    // What is left is an answer that isn't the JSON we asked for.
    console.error("Unusable AI answer:", error);
    throw new AiError("Claude's answer couldn't be read. Please try again.");
  }
}
