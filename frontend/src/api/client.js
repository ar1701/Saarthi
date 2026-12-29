const TOKEN_KEY = "saarthi_token";

export function getStoredToken() {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    // ignore storage errors
  }
}

function buildHeaders(custom = {}, isFormData = false) {
  const headers = { ...custom };
  if (!isFormData && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }
  const token = getStoredToken();
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  return headers;
}

export async function apiFetch(path, options = {}) {
  const isFormData = options.body instanceof FormData;
  const response = await fetch(`/api${path}`, {
    ...options,
    credentials: "include",
    headers: buildHeaders(options.headers, isFormData),
    body:
      isFormData || typeof options.body === "string" || !options.body
        ? options.body
        : JSON.stringify(options.body),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const err = new Error(data.error || `Request failed (${response.status})`);
    err.status = response.status;
    throw err;
  }
  return data;
}

export async function streamChat({ message, threadId, language, documentId, onMeta, onChunk, onDone, onError }) {
  const response = await fetch("/api/chat/stream", {
    method: "POST",
    credentials: "include",
    headers: buildHeaders(),
    body: JSON.stringify({ message, threadId, language, documentId }),
  });

  if (!response.ok || !response.body) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.error || "Failed to start AI stream.");
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder("utf-8");
  let buffer = "";

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    const events = buffer.split("\n\n");
    buffer = events.pop() || "";

    for (const block of events) {
      const lines = block.split("\n");
      let eventType = "message";
      let dataRaw = "";
      for (const line of lines) {
        if (line.startsWith("event:")) eventType = line.slice(6).trim();
        if (line.startsWith("data:")) dataRaw += line.slice(5).trim();
      }
      if (!dataRaw) continue;
      try {
        const payload = JSON.parse(dataRaw);
        if (eventType === "meta" && onMeta) onMeta(payload);
        else if (eventType === "chunk" && onChunk) onChunk(payload.delta);
        else if (eventType === "done" && onDone) onDone(payload);
        else if (eventType === "error" && onError) onError(payload.error);
      } catch {
        // ignore parse errors
      }
    }
  }
}
