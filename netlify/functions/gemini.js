import { GoogleGenAI } from "@google/genai";
import { readBoundedBody } from './_shared/webHandler.js';
import {
  buildPortfolioSystemInstruction,
  getSuggestedActionIds,
} from "./_shared/portfolio-context.js";

const MAX_BODY_LENGTH = 16_000;
const MAX_MESSAGE_LENGTH = 600;
const MAX_HISTORY_ITEMS = 8;
const MAX_HISTORY_TEXT_LENGTH = 800;
const GEMINI_TIMEOUT_MS = 10_000;

const DEFAULT_MODEL_CANDIDATES = [
  "gemini-3.5-flash-lite",
  "gemini-3.1-flash-lite",
  "gemini-3.6-flash",
  "gemini-2.5-flash-lite",
];

const responseHeaders = {
  "Cache-Control": "no-store",
  "Content-Type": "application/json; charset=utf-8",
  "X-Content-Type-Options": "nosniff",
};

const jsonResponse = (status, payload, headers = {}) => new Response(
  JSON.stringify(payload),
  {
    status,
    headers: { ...responseHeaders, ...headers },
  },
);

const invalidInput = (message) => jsonResponse(400, {
  error: { code: "invalid_input", message },
});

const sanitizeHistory = (history) => {
  if (history === undefined) return [];
  if (!Array.isArray(history)) return null;

  const sanitized = [];

  for (const entry of history.slice(-MAX_HISTORY_ITEMS)) {
    if (!entry || !["user", "model"].includes(entry.role) || typeof entry.text !== "string") {
      return null;
    }

    const text = entry.text.trim();
    if (!text || text.length > MAX_HISTORY_TEXT_LENGTH) return null;
    if (entry.role === "model" && sanitized.length === 0) continue;
    if (sanitized.at(-1)?.role === entry.role) continue;

    sanitized.push({ role: entry.role, parts: [{ text }] });
  }

  if (sanitized.at(-1)?.role === "user") sanitized.pop();

  return sanitized;
};

const getModelCandidates = () => {
  const configured = process.env.GEMINI_MODEL?.trim();
  if (!configured) return DEFAULT_MODEL_CANDIDATES;
  const deduped = DEFAULT_MODEL_CANDIDATES.filter((model) => model !== configured);
  return [configured, ...deduped];
};

const sanitizeErrorDetail = (error) => String(error?.message || "")
  .replace(/AIza[0-9A-Za-z_-]{10,}/g, "[redacted]")
  .replace(/(api[_-]?key|key)=[^&\s"']+/gi, "$1=[redacted]")
  .slice(0, 260);

const isTimeoutError = (error) => Number(error?.status) === 504
  || error?.name === "AbortError"
  || error?.name === "RequestTimeoutError"
  || /timed?\s*out|timeout|deadline_exceeded/i.test(error?.message || "");

const isRateLimitError = (error) => Number(error?.status) === 429
  || /resource_exhausted|quota|rate\s*limit|429/i.test(error?.message || "");

const isAuthOrKeyError = (error) => /api\s*key\s*not\s*valid|api_key_invalid|permission_denied|unauthenticated/i.test(error?.message || "");

const shouldTryFallback = (error) => {
  if (isAuthOrKeyError(error)) return false;
  const status = Number(error?.status);
  if ([400, 404, 429, 500, 502, 503, 504].includes(status)) return true;
  if (isTimeoutError(error) || isRateLimitError(error)) return true;
  return /not\s*found|deprecated|unsupported|unavailable|overloaded/i.test(error?.message || "");
};

export const createChatHandler = (createClient = (apiKey) => new GoogleGenAI({ apiKey })) => async (request) => {
  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: responseHeaders });
  }

  if (request.method !== "POST") {
    return jsonResponse(405, {
      error: { code: "method_not_allowed", message: "Method not allowed." },
    }, { Allow: "POST" });
  }

  if (request.headers.get('sec-fetch-site') === 'cross-site') {
    return jsonResponse(403, { error: { code: 'forbidden', message: 'Cross-site request denied.' } });
  }
  if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get('content-type') || '')) {
    return jsonResponse(415, { error: { code: 'invalid_input', message: 'JSON content type required.' } });
  }

  const declaredLength = Number(request.headers.get("content-length") || 0);
  if (declaredLength > MAX_BODY_LENGTH) {
    return jsonResponse(413, {
      error: { code: "payload_too_large", message: "Request body is too large." },
    });
  }

  let payload;
  try {
    const rawBody = await readBoundedBody(request, MAX_BODY_LENGTH);
    if (!rawBody || rawBody.length > MAX_BODY_LENGTH) {
      return invalidInput("A JSON request body is required.");
    }
    payload = JSON.parse(rawBody);
  } catch (error) {
    if (error?.status === 413) return jsonResponse(413, { error: { code: 'payload_too_large', message: 'Request body is too large.' } });
    return invalidInput("The request body must be valid JSON.");
  }

  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return invalidInput("The request body must be a JSON object.");
  }

  const message = typeof payload.message === "string" ? payload.message.trim() : "";
  if (!message || message.length > MAX_MESSAGE_LENGTH) {
    return invalidInput(`Message must contain between 1 and ${MAX_MESSAGE_LENGTH} characters.`);
  }

  const history = sanitizeHistory(payload.history);
  if (history === null) {
    return invalidInput("Chat history contains an invalid entry.");
  }

  const locale = payload.locale === "id" ? "id" : "en";
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return jsonResponse(503, {
      error: { code: "service_unavailable", message: "The assistant is not configured." },
    });
  }

  const ai = createClient(apiKey);
  const systemInstruction = buildPortfolioSystemInstruction(locale);
  const candidates = getModelCandidates();
  let lastError = null;
  let receivedEmptyReply = false;

  for (const model of candidates) {
    try {
      const chat = ai.chats.create({
        model,
        history,
        config: {
          systemInstruction,
          maxOutputTokens: 1024,
          httpOptions: { timeout: GEMINI_TIMEOUT_MS },
        },
      });

      const result = await chat.sendMessage({ message });
      const reply = result?.text?.trim();

      if (reply) {
        return jsonResponse(200, {
          reply,
          actions: getSuggestedActionIds(message),
        });
      }

      receivedEmptyReply = true;
      console.error("Gemini request returned empty reply:", model);
    } catch (error) {
      lastError = error;
      const status = Number(error?.status) || 0;
      const reason = isTimeoutError(error)
        ? "timeout"
        : isRateLimitError(error)
          ? "rate_limit"
          : "provider_error";

      console.error("Gemini request failed:", {
        model,
        status,
        reason,
        detail: sanitizeErrorDetail(error),
      });

      if (!shouldTryFallback(error)) {
        break;
      }
    }
  }

  if (lastError) {
    if (isTimeoutError(lastError)) {
      return jsonResponse(504, {
        error: {
          code: "timeout",
          message: "The assistant took too long to respond.",
        },
      });
    }

    if (isRateLimitError(lastError)) {
      return jsonResponse(429, {
        error: {
          code: "rate_limit",
          message: "Too many assistant requests. Please try again shortly.",
        },
      });
    }
  }

  return jsonResponse(502, {
    error: {
      code: receivedEmptyReply && !lastError ? "empty_response" : "provider_error",
      message: "The assistant is temporarily unavailable.",
    },
  });
};

export default createChatHandler();

export const config = {
  path: "/api/chat",
  rateLimit: {
    windowLimit: 12,
    windowSize: 60,
    aggregateBy: ["ip", "domain"],
  },
};
