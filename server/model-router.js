const OPENROUTER_BASE = "https://openrouter.ai/api/v1";
const DEFAULT_OMNIROUTE_BASE = "http://127.0.0.1:20128/v1";

function safeBaseUrl(value) {
  const raw = String(value || DEFAULT_OMNIROUTE_BASE).replace(/\/+$/, "");
  let url;
  try { url = new URL(raw); } catch { throw new Error("OMNIROUTE_BASE_URL no es una URL válida."); }
  const localHost = ["127.0.0.1", "localhost", "::1"].includes(url.hostname);
  if (url.protocol !== "http:" || !localHost || url.username || url.password) {
    throw new Error("Por seguridad, los proveedores locales deben usar HTTP en localhost/127.0.0.1.");
  }
  return raw;
}

export function getModelRouterConfig(env = process.env) {
  const provider = String(env.MODEL_ROUTER_PROVIDER || "omniroute").toLowerCase();
  if (!["omniroute", "openrouter", "ollama"].includes(provider)) throw new Error("MODEL_ROUTER_PROVIDER debe ser omniroute, openrouter u ollama.");
  if (provider === "ollama") return { provider, baseUrl: safeBaseUrl(env.OLLAMA_BASE_URL || "http://127.0.0.1:11434/v1"), apiKey: env.OLLAMA_API_KEY || "ollama-local", model: env.OLLAMA_MODEL || "qwen2.5:1.5b" };
  if (provider === "openrouter") return {
    provider, baseUrl: OPENROUTER_BASE, apiKey: env.OPENROUTER_API_KEY || "",
    model: env.OPENROUTER_MODEL || "openrouter/auto"
  };
  return {
    provider, baseUrl: safeBaseUrl(env.OMNIROUTE_BASE_URL),
    apiKey: env.OMNIROUTE_API_KEY || "", model: env.OMNIROUTE_MODEL || "auto"
  };
}

async function requestJson(url, apiKey, options = {}) {
  if (!apiKey) throw new Error("Falta la clave API del proveedor seleccionado. Configúrala en el archivo .env local.");
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), options.timeout || 12000);
  try {
    const response = await fetch(url, {
      method: options.method || "GET",
      headers: { Authorization: `Bearer ${apiKey}`, ...(options.body ? { "Content-Type": "application/json" } : {}) },
      ...(options.body ? { body: JSON.stringify(options.body) } : {}),
      signal: controller.signal
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      const message = payload?.error?.message || payload?.message || `El proveedor respondió HTTP ${response.status}.`;
      const error = new Error(String(message).slice(0, 700));
      error.status = response.status;
      throw error;
    }
    return payload;
  } catch (error) {
    if (error.name === "AbortError") throw new Error("El proveedor tardó demasiado en responder.");
    throw error;
  } finally { clearTimeout(timer); }
}

export async function getRouterStatus(env = process.env) {
  let config;
  try { config = getModelRouterConfig(env); }
  catch (error) { return { configured: false, available: false, provider: "unknown", error: error.message }; }
  if (!config.apiKey) return { configured: false, available: false, provider: config.provider, model: config.model, note: "Falta configurar la clave del proveedor en .env." };
  try {
    const data = await requestJson(config.baseUrl + "/models", config.apiKey);
    const models = Array.isArray(data.data) ? data.data : [];
    return { configured: true, available: true, provider: config.provider, model: config.model, modelsCount: models.length, models: models.slice(0, 30).map(item => ({ id: String(item.id || ""), name: String(item.name || item.id || "") })) };
  } catch (error) {
    return { configured: true, available: false, provider: config.provider, model: config.model, error: error.message };
  }
}

export async function routeTextTask(input, env = process.env) {
  const config = getModelRouterConfig(env);
  if (!config.apiKey) throw new Error("Falta configurar la clave API del proveedor seleccionado en .env.");
  if (!input || typeof input !== "object" || !Array.isArray(input.messages) || input.messages.length < 1 || input.messages.length > 30) {
    throw new Error("Envía entre 1 y 30 mensajes.");
  }
  const messages = input.messages.map(message => {
    if (!message || !["system", "user", "assistant"].includes(message.role) || typeof message.content !== "string" || !message.content.trim() || message.content.length > 12000) {
      throw new Error("Cada mensaje debe tener un rol válido y texto de hasta 12.000 caracteres.");
    }
    return { role: message.role, content: message.content };
  });
  const model = typeof input.model === "string" && /^[a-zA-Z0-9._:/-]{1,120}$/.test(input.model) ? input.model : config.model;
  const body = { model, messages, temperature: Number.isFinite(input.temperature) ? Math.max(0, Math.min(1.2, input.temperature)) : 0.7, max_tokens: Number.isInteger(input.max_tokens) ? Math.max(64, Math.min(3000, input.max_tokens)) : 900 };
  const data = await requestJson(config.baseUrl + "/chat/completions", config.apiKey, { method: "POST", body, timeout: 90000 });
  const content = data?.choices?.[0]?.message?.content;
  if (typeof content !== "string" || !content.trim()) throw new Error("El modelo no devolvió texto en un formato compatible.");
  return { provider: config.provider, model: data.model || model, content, usage: data.usage || null, requestId: data.id || null };
}


const ANTHROPIC_BASE = "https://api.anthropic.com/v1";
export function getClaudeConfig(env = process.env) {
  return {
    provider: "anthropic",
    baseUrl: ANTHROPIC_BASE,
    apiKey: env.ANTHROPIC_API_KEY || "",
    model: env.ANTHROPIC_MODEL || "claude-sonnet-4-20250514"
  };
}

async function requestClaude(path, body, env = process.env) {
  const config = getClaudeConfig(env);
  if (!config.apiKey) throw new Error("Claude API no está configurada. Añade ANTHROPIC_API_KEY en el .env local; la suscripción normal de Claude no sustituye esta clave.");
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 90000);
  try {
    const response = await fetch(config.baseUrl + path, {
      method: "POST",
      headers: {
        "x-api-key": config.apiKey,
        "anthropic-version": "2023-06-01",
        "content-type": "application/json"
      },
      body: JSON.stringify(body),
      signal: controller.signal
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      const message = payload?.error?.message || `Claude API respondió HTTP ${response.status}.`;
      const error = new Error(String(message).slice(0, 700));
      error.status = response.status;
      throw error;
    }
    return payload;
  } catch (error) {
    if (error.name === "AbortError") throw new Error("Claude tardó demasiado en responder.");
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

export async function getClaudeStatus(env = process.env) {
  const config = getClaudeConfig(env);
  if (!config.apiKey) return {
    configured: false, available: false, provider: "anthropic", model: config.model,
    note: "Falta ANTHROPIC_API_KEY. La cuenta web normal y la suscripción normal de Claude no proporcionan por sí solas acceso a la API."
  };
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);
    let response;
    try {
      response = await fetch(config.baseUrl + "/models?limit=20", {
        method: "GET",
        headers: { "x-api-key": config.apiKey, "anthropic-version": "2023-06-01" },
        signal: controller.signal
      });
    } finally { clearTimeout(timer); }
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data?.error?.message || `Claude API respondió HTTP ${response.status}.`);
    const models = Array.isArray(data.data) ? data.data : [];
    return {
      configured: true, available: true, provider: "anthropic", model: config.model,
      modelsCount: models.length,
      models: models.slice(0, 20).map(item => ({ id: String(item.id || ""), name: String(item.display_name || item.id || "") }))
    };
  } catch (error) {
    return { configured: true, available: false, provider: "anthropic", model: config.model, error: error.name === "AbortError" ? "Claude API tardó demasiado en responder." : error.message };
  }
}

export async function routeClaudeTask(input, env = process.env) {
  const config = getClaudeConfig(env);
  if (!config.apiKey) throw new Error("Claude API no está configurada. Añade ANTHROPIC_API_KEY en el .env local; no se puede usar automáticamente la suscripción normal.");
  if (!input || typeof input !== "object" || !Array.isArray(input.messages) || input.messages.length < 1 || input.messages.length > 30) {
    throw new Error("Envía entre 1 y 30 mensajes para Claude.");
  }
  const system = input.messages.filter(message => message?.role === "system").map(message => String(message.content || "").slice(0, 12000)).join("\n\n");
  const messages = input.messages.filter(message => message?.role !== "system").map(message => {
    if (!message || !["user", "assistant"].includes(message.role) || typeof message.content !== "string" || !message.content.trim() || message.content.length > 12000) {
      throw new Error("Los mensajes para Claude deben tener rol user/assistant y texto de hasta 12.000 caracteres.");
    }
    return { role: message.role, content: message.content };
  });
  if (!messages.length) throw new Error("Claude necesita al menos un mensaje user o assistant.");
  const model = typeof input.model === "string" && /^[a-zA-Z0-9._:-]{1,120}$/.test(input.model) ? input.model : config.model;
  const body = {
    model,
    max_tokens: Number.isInteger(input.max_tokens) ? Math.max(64, Math.min(3000, input.max_tokens)) : 1200,
    ...(system ? { system } : {}),
    messages
  };
  const data = await requestClaude("/messages", body, env);
  const content = Array.isArray(data.content) ? data.content.filter(item => item.type === "text").map(item => item.text).join("\n") : "";
  if (!content.trim()) throw new Error("Claude no devolvió texto en un formato compatible.");
  return { provider: "anthropic", model: data.model || model, content, usage: data.usage || null, requestId: data.id || null };
}

export async function collaborateOnTask(input, env = process.env) {
  if (!input || typeof input.task !== "string" || !input.task.trim() || input.task.length > 10000) {
    throw new Error("Describe una tarea de colaboración de hasta 10.000 caracteres.");
  }
  const claude = await routeClaudeTask({
    messages: [
      { role: "system", content: "Eres un ingeniero senior colaborando en AI Shorts Studio. Propón una solución concreta, segura y comprobable. No afirmes haber ejecutado pruebas que no ejecutaste." },
      { role: "user", content: input.task }
    ],
    model: input.claudeModel
  }, env);
  const reviewer = await routeTextTask({
    messages: [
      { role: "system", content: "Actúa como revisor independiente de ingeniería. Busca errores, riesgos, casos límite y pruebas necesarias. No repitas la propuesta; entrega una revisión concreta." },
      { role: "user", content: "Tarea:\n" + input.task + "\n\nPropuesta de Claude:\n" + claude.content }
    ],
    model: input.reviewerModel,
    max_tokens: 1200
  }, env);
  return {
    collaboration: "claude_then_independent_review",
    claude: { provider: claude.provider, model: claude.model, content: claude.content, usage: claude.usage },
    review: { provider: reviewer.provider, model: reviewer.model, content: reviewer.content, usage: reviewer.usage },
    note: "Son propuestas y revisión de texto. Ningún archivo se modifica automáticamente."
  };
}


// Google Gemini Developer API (free tier where available; no billing is enabled here).
const GEMINI_BASE = "https://generativelanguage.googleapis.com/v1beta";
export function getGeminiConfig(env = process.env) {
  return {
    provider: "gemini",
    baseUrl: GEMINI_BASE,
    apiKey: env.GEMINI_API_KEY || "",
    model: env.GEMINI_MODEL || "gemini-3.5-flash-lite"
  };
}

export function getGeminiStatus(env = process.env) {
  const config = getGeminiConfig(env);
  return {
    provider: "gemini",
    configured: Boolean(config.apiKey),
    available: config.apiKey ? null : false,
    connection: config.apiKey ? "untested" : "not_configured",
    model: config.model,
    note: config.apiKey
      ? "Clave configurada. La disponibilidad real depende de la cuota gratuita de Google."
      : "Falta GEMINI_API_KEY. Puedes usar el nivel gratuito de AI Studio; no actives facturación."
  };
}

export async function routeGeminiTask(input, env = process.env) {
  const config = getGeminiConfig(env);
  if (!config.apiKey) throw new Error("Gemini no está configurado. Añade GEMINI_API_KEY al .env local.");
  if (!input || typeof input !== "object" || !Array.isArray(input.messages) || input.messages.length < 1 || input.messages.length > 30) {
    throw new Error("Envía entre 1 y 30 mensajes para Gemini.");
  }
  const systemMessages = [];
  const contents = input.messages.map(message => {
    if (!message || !["system", "user", "assistant"].includes(message.role) || typeof message.content !== "string" || !message.content.trim() || message.content.length > 12000) {
      throw new Error("Cada mensaje debe tener un rol válido y texto de hasta 12.000 caracteres.");
    }
    if (message.role === "system") {
      systemMessages.push(message.content);
      return null;
    }
    return {
      role: message.role === "assistant" ? "model" : "user",
      parts: [{ text: message.content }]
    };
  }).filter(Boolean);
  if (!contents.length) throw new Error("Incluye al menos un mensaje de usuario.");
  const model = typeof input.model === "string" && /^[a-zA-Z0-9._:-]{1,120}$/.test(input.model) ? input.model : config.model;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 90000);
  try {
    const body = { contents, generationConfig: { maxOutputTokens: 2048 } };
    if (systemMessages.length) body.systemInstruction = { parts: [{ text: systemMessages.join("\n\n") }] };
    const response = await fetch(config.baseUrl + "/models/" + encodeURIComponent(model) + ":generateContent", {
      method: "POST",
      headers: { "x-goog-api-key": config.apiKey, "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: controller.signal
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const message = data?.error?.message || `Gemini API respondió HTTP ${response.status}. Comprueba el acceso al modelo y la cuota gratuita; no actives facturación.`;
      const error = new Error(String(message).slice(0, 700));
      error.status = response.status;
      throw error;
    }
    const content = Array.isArray(data.candidates?.[0]?.content?.parts)
      ? data.candidates[0].content.parts.map(part => part.text || "").join("\n")
      : "";
    if (!content.trim()) throw new Error("Gemini no devolvió texto. Puede que la respuesta se haya bloqueado o que no haya candidatos.");
    return { provider: "gemini", model, content, usage: data.usageMetadata || null, requestId: response.headers.get("x-request-id") || null };
  } catch (error) {
    if (error.name === "AbortError") throw new Error("Gemini tardó demasiado en responder.");
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

export async function collaborateGeminiTask(input, env = process.env) {
  if (!input || typeof input.task !== "string" || !input.task.trim() || input.task.length > 10000) {
    throw new Error("Describe una tarea de colaboración de hasta 10.000 caracteres.");
  }
  const proposal = await routeGeminiTask({
    messages: [
      { role: "system", content: "Eres un ingeniero senior colaborando en AI Shorts Studio. Propón una solución concreta, segura y comprobable. No afirmes haber ejecutado pruebas que no ejecutaste." },
      { role: "user", content: input.task }
    ],
    model: input.geminiModel
  }, env);
  const review = await routeTextTask({
    messages: [
      { role: "system", content: "Actúa como revisor independiente. Detecta errores, riesgos, casos límite y pruebas necesarias. Sé concreto y no afirmes haber ejecutado pruebas." },
      { role: "user", content: "Tarea:\n" + input.task + "\n\nPropuesta de Gemini:\n" + proposal.content }
    ],
    model: input.reviewerModel,
    max_tokens: 1200
  }, env);
  return {
    collaboration: "gemini_then_independent_review",
    gemini: { provider: proposal.provider, model: proposal.model, content: proposal.content, usage: proposal.usage },
    review: { provider: review.provider, model: review.model, content: review.content, usage: review.usage },
    note: "Gemini propone y el modelo revisor critica. La respuesta no modifica archivos ni ejecuta comandos."
  };
}
