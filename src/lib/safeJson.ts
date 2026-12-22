export interface ParsedApiResponse<T> {
  data: T | null;
  rawText: string;
  fallbackError: string | null;
}

/**
 * Safely read and parse a fetch Response as JSON without throwing
 * `SyntaxError: Unexpected token ... is not valid JSON` when Vercel or a proxy
 * returns plain text / HTML (e.g. "An error occurred with your deployment").
 */
export async function parseApiJson<T>(
  response: Response,
  context = "request"
): Promise<ParsedApiResponse<T>> {
  let rawText = "";
  try {
    rawText = await response.text();
  } catch {
    return {
      data: null,
      rawText: "",
      fallbackError: `Unable to read the server response for ${context}. Please retry.`,
    };
  }

  const trimmed = rawText.trim();
  if (trimmed) {
    try {
      const parsed = JSON.parse(trimmed) as T;
      return { data: parsed, rawText, fallbackError: null };
    } catch {
      // Fall through to build a clear, actionable message for non-JSON responses.
    }
  }

  const lower = trimmed.toLowerCase();
  if (
    response.status === 504 ||
    lower.includes("timeout") ||
    lower.includes("function_invocation_timeout")
  ) {
    return {
      data: null,
      rawText,
      fallbackError:
        "The server timed out before finishing. Try a shorter script, switch to Beat Breakdown, or retry in a moment.",
    };
  }

  if (
    response.status === 413 ||
    lower.includes("payload") ||
    lower.includes("entity too large") ||
    lower.includes("function_payload_too_large")
  ) {
    return {
      data: null,
      rawText,
      fallbackError:
        "The generated audio exceeded the serverless payload limit. Split the script into shorter beats and try again.",
    };
  }

  if (response.status >= 500 || lower.includes("an error occurred")) {
    return {
      data: null,
      rawText,
      fallbackError: `The server hit a temporary error (HTTP ${response.status || 500}) during ${context}. Please retry in a few seconds.`,
    };
  }

  return {
    data: null,
    rawText,
    fallbackError: `Unexpected non-JSON response (HTTP ${response.status}) during ${context}. Please retry.`,
  };
}
