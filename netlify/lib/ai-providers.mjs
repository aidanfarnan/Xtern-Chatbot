// One small adapter per AI provider, so the chat function doesn't care which one is used.
//
// Choose with Netlify environment variables (no code changes needed):
//
//   EXTERN_AI_PROVIDER   openai | anthropic | gemini | mistral | groq | openrouter | custom
//                        If unset: openai when OPENAI_API_KEY is set, otherwise anthropic when
//                        ANTHROPIC_API_KEY is set.
//   EXTERN_CHAT_MODEL    model name. Has a default for openai and anthropic; required for the rest.
//
// Each provider reads its own key (see PROVIDERS below). "custom" is any service that speaks the
// OpenAI chat format: set EXTERN_AI_BASE_URL and EXTERN_AI_API_KEY.
//
// Every adapter has the same shape:
//   stream({ system, messages, onText }) -> { finish: "ok" | "refused" | "cut_off", usage }
// where messages are [{ role: "user" | "assistant", content: string }].

import OpenAI from "openai";
import Anthropic from "@anthropic-ai/sdk";

// Services that accept the OpenAI chat format. Base URLs and model names change over time:
// check the provider's docs if one stops working.
const OPENAI_STYLE = {
  openai: { keyVar: "OPENAI_API_KEY", baseURL: undefined, defaultModel: "gpt-4o-mini" },
  gemini: { keyVar: "GEMINI_API_KEY", baseURL: "https://generativelanguage.googleapis.com/v1beta/openai/" },
  mistral: { keyVar: "MISTRAL_API_KEY", baseURL: "https://api.mistral.ai/v1" },
  groq: { keyVar: "GROQ_API_KEY", baseURL: "https://api.groq.com/openai/v1" },
  openrouter: { keyVar: "OPENROUTER_API_KEY", baseURL: "https://openrouter.ai/api/v1" },
  custom: { keyVar: "EXTERN_AI_API_KEY", baseURLVar: "EXTERN_AI_BASE_URL" },
};

export const PROVIDER_NAMES = [...Object.keys(OPENAI_STYLE), "anthropic"];

// ---------- OpenAI and OpenAI-compatible services ----------
function openaiStyle(name, model, apiKey, baseURL) {
  const client = new OpenAI({ apiKey, ...(baseURL ? { baseURL } : {}) });
  const official = name === "openai";
  // Older chat models take a temperature; OpenAI's reasoning models (o-series, gpt-5) reject it.
  const takesTemperature = !official || /^(gpt-4|gpt-3\.5)/.test(model);

  return {
    async stream({ system, messages, onText }) {
      const completion = await client.chat.completions.create({
        model,
        // OpenAI's own API uses the newer limit name; compatible services mostly use the older one.
        // Reasoning models spend part of the allowance thinking, so they get more room.
        ...(official ? { max_completion_tokens: takesTemperature ? 1200 : 8000 } : { max_tokens: 1200 }),
        ...(takesTemperature ? { temperature: 0.3 } : {}),
        stream: true,
        ...(official ? { stream_options: { include_usage: true } } : {}),
        messages: [{ role: "system", content: system }, ...messages],
      });
      let finishReason = null;
      let usage = null;
      for await (const chunk of completion) {
        const choice = chunk.choices?.[0];
        if (choice?.delta?.content) onText(choice.delta.content);
        if (choice?.finish_reason) finishReason = choice.finish_reason;
        if (chunk.usage) usage = chunk.usage;
      }
      return {
        finish: finishReason === "content_filter" ? "refused" : finishReason === "length" ? "cut_off" : "ok",
        usage: usage && {
          in: usage.prompt_tokens,
          cached: usage.prompt_tokens_details?.cached_tokens,
          out: usage.completion_tokens,
        },
      };
    },
  };
}

// ---------- Anthropic (Claude) ----------
// Effort: how much Claude thinks first (EXTERN_AI_EFFORT, default low: chat replies rarely gain from more).
// Models that take an effort setting, and models that can retry on another model if a safety
// check declines. Older models get neither, so switching to one never breaks the request.
const CLAUDE_EFFORT = /^claude-(opus-5|sonnet-5-5|haiku-5|fable-5|mythos-5|opus-4-[678]|sonnet-4-6)/;
const CLAUDE_FALLBACKS = /^claude-(opus-5|sonnet-5-5|fable-5|mythos-5)/;

function anthropic(model, apiKey, effort) {
  const client = new Anthropic({ apiKey }); // chat replies rarely gain from more thinking
  const fallbacks = CLAUDE_FALLBACKS.test(model);

  return {
    async stream({ system, messages, onText }) {
      const stream = client.beta.messages.stream({
        model,
        max_tokens: 8000,
        ...(CLAUDE_EFFORT.test(model) ? { output_config: { effort } } : {}),
        ...(fallbacks ? { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" } : {}),
        // Same text on every request, so the knowledge is served from the prompt cache.
        system: [{ type: "text", text: system, cache_control: { type: "ephemeral" } }],
        messages,
      });
      for await (const event of stream) {
        if (event.type === "content_block_delta" && event.delta.type === "text_delta") onText(event.delta.text);
      }
      const final = await stream.finalMessage();
      return {
        finish: final.stop_reason === "refusal" ? "refused" : final.stop_reason === "max_tokens" ? "cut_off" : "ok",
        usage: {
          in: final.usage.input_tokens,
          cached: final.usage.cache_read_input_tokens,
          out: final.usage.output_tokens,
        },
      };
    },
  };
}

// ---------- Choosing one ----------
// Returns { name, model, adapter } or { error } explaining what's missing (never the key itself).
export function chooseProvider(env = process.env) {
  let name = (env.EXTERN_AI_PROVIDER || "").trim().toLowerCase();
  if (!name) name = env.OPENAI_API_KEY ? "openai" : env.ANTHROPIC_API_KEY ? "anthropic" : "";
  if (!name) return { error: "No AI key set. Add OPENAI_API_KEY or ANTHROPIC_API_KEY, or set EXTERN_AI_PROVIDER." };
  if (!PROVIDER_NAMES.includes(name)) {
    return { error: `Unknown EXTERN_AI_PROVIDER "${name}". Use one of: ${PROVIDER_NAMES.join(", ")}.` };
  }

  if (name === "anthropic") {
    if (!env.ANTHROPIC_API_KEY) return { error: "EXTERN_AI_PROVIDER is anthropic but ANTHROPIC_API_KEY is not set." };
    const model = env.EXTERN_CHAT_MODEL || "claude-haiku-5-5"; // low-cost; set EXTERN_CHAT_MODEL=claude-opus-5-5 for the most capable
    return { name, model, adapter: anthropic(model, env.ANTHROPIC_API_KEY, env.EXTERN_AI_EFFORT || "low") };
  }

  const { keyVar, defaultModel } = OPENAI_STYLE[name];
  const baseURL = OPENAI_STYLE[name].baseURLVar ? env[OPENAI_STYLE[name].baseURLVar] : OPENAI_STYLE[name].baseURL;
  if (!env[keyVar]) return { error: `EXTERN_AI_PROVIDER is ${name} but ${keyVar} is not set.` };
  if (name === "custom" && !baseURL) return { error: "EXTERN_AI_PROVIDER is custom but EXTERN_AI_BASE_URL is not set." };
  const model = env.EXTERN_CHAT_MODEL || defaultModel;
  if (!model) return { error: `EXTERN_AI_PROVIDER is ${name}: set EXTERN_CHAT_MODEL to one of its model names.` };
  return { name, model, adapter: openaiStyle(name, model, env[keyVar], baseURL) };
}
