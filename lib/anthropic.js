// Minimal Anthropic Messages API client (no SDK needed).
import { config } from "./config.js";
import { HttpError } from "./http.js";

const API = "https://api.anthropic.com/v1/messages";

function headers() {
  return {
    "content-type": "application/json",
    "x-api-key": config.anthropicKey(),
    "anthropic-version": "2023-06-01",
  };
}

function providerError(status, body) {
  console.error("Anthropic error", status, body?.slice?.(0, 500));
  if (status === 429 || status === 529) return new HttpError("busy", "The narrator is busy right now. Try again in a moment.", 503);
  if (status === 401 || status === 403) return new HttpError("config", "The story service key isn't set up correctly.", 500);
  return new HttpError("provider", "The narrator couldn't respond. Try again.", 502);
}

// Streams the narrator's reply. Calls onText(delta) for each chunk and resolves with the
// full reply text. With `tool`, the model is asked (not forced) to answer through that
// tool, which keeps its JSON well formed; if the model replies in plain text instead, or
// the API turns the tool request down, the plain text reply is used.
export async function streamText({ system, user, model, maxTokens = 1500, onText, signal, tool }) {
  const body = (withTool) => JSON.stringify({
    model,
    max_tokens: maxTokens,
    stream: true,
    // The long, unchanging part (rules + story bible) is cached, so each turn costs less.
    system: [{ type: "text", text: system, cache_control: { type: "ephemeral" } }],
    messages: [{ role: "user", content: user }],
    ...(withTool ? { tools: [tool], tool_choice: { type: "auto" } } : {}),
  });

  let res = await fetch(API, { method: "POST", headers: headers(), signal, body: body(Boolean(tool)) });
  if (!res.ok && tool && res.status === 400) {
    console.error("Anthropic rejected the tool request; retrying as plain text:", (await res.text().catch(() => "")).slice(0, 500));
    res = await fetch(API, { method: "POST", headers: headers(), signal, body: body(false) });
  }
  if (!res.ok || !res.body) throw providerError(res.status, await res.text().catch(() => ""));

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buf = "";
  let text = "";
  let toolJson = "";
  let stopReason = null;
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buf += decoder.decode(value, { stream: true });
    let idx;
    while ((idx = buf.indexOf("\n\n")) !== -1) {
      const block = buf.slice(0, idx);
      buf = buf.slice(idx + 2);
      const dataLine = block.split("\n").find((l) => l.startsWith("data:"));
      if (!dataLine) continue;
      let evt;
      try { evt = JSON.parse(dataLine.slice(5).trim()); } catch { continue; }
      if (evt.type === "content_block_delta" && evt.delta?.type === "text_delta") {
        text += evt.delta.text;
        onText?.(evt.delta.text);
      } else if (evt.type === "content_block_delta" && evt.delta?.type === "input_json_delta") {
        toolJson += evt.delta.partial_json;
        onText?.(evt.delta.partial_json);
      } else if (evt.type === "message_delta" && evt.delta?.stop_reason) {
        stopReason = evt.delta.stop_reason;
      } else if (evt.type === "error") {
        throw providerError(529, JSON.stringify(evt.error));
      }
    }
  }
  if (stopReason === "refusal") throw new HttpError("refused", "The narrator wouldn't write that. Try a different action.", 422);
  return toolJson.trim() ? toolJson : text;
}

// One-shot call with an image (used to describe a player's photo).
export async function describeImage({ prompt, imageBase64, mediaType, model }) {
  const res = await fetch(API, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({
      model,
      max_tokens: 400,
      messages: [{
        role: "user",
        content: [
          { type: "image", source: { type: "base64", media_type: mediaType, data: imageBase64 } },
          { type: "text", text: prompt },
        ],
      }],
    }),
  });
  if (!res.ok) throw providerError(res.status, await res.text().catch(() => ""));
  const data = await res.json();
  return (data.content || []).filter((b) => b.type === "text").map((b) => b.text).join("");
}

// Escapes raw line breaks and tabs that appear inside JSON strings (a common model slip).
function repairJson(text) {
  let out = "", inStr = false, esc = false;
  for (const c of text) {
    if (inStr) {
      if (esc) { esc = false; out += c; continue; }
      if (c === "\\") { esc = true; out += c; continue; }
      if (c === '"') { inStr = false; out += c; continue; }
      if (c === "\n") { out += "\\n"; continue; }
      if (c === "\r") { continue; }
      if (c === "\t") { out += "\\t"; continue; }
      out += c;
    } else {
      if (c === '"') inStr = true;
      out += c;
    }
  }
  return out.replace(/,\s*([}\]])/g, "$1"); // trailing commas
}

export function parseJsonObject(text) {
  if (!text) return null;
  const cleaned = String(text).replace(/```(?:json)?/gi, "");
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start === -1 || end <= start) return null;
  const body = cleaned.slice(start, end + 1);
  try { return JSON.parse(body); } catch { /* try a repair */ }
  try { return JSON.parse(repairJson(body)); } catch { return null; }
}
