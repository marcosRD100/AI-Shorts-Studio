const OPENROUTER_BASE = "https://openrouter.ai/api/v1";
const DEFAULT_OMNIROUTE_BASE = "http://127.0.0.1:20128/v1";

function safeBaseUrl(value) {
  const raw = String(value || DEFAULT_OMNIROUTE_BASE).replace(/\/+$/, "");
  let url;
  try { url = new URL(raw); } catch { throw new Error("OMNIROUTE_BASE_URL no es una URL válida."); }
  const localHost = ["127.0.0.1", "localhost", "::1"].includes(url.hostname);
  if (url.protocol !== "http:" || !localHost || url.username || url.password) {
    throw new Error("Por seguridad, OmniRoute debe usar HTTP local (localhost/127.0.0.1).");
  }
  return raw;
}

export function getModelRouterConfig(env = process.env) {
  const provider = String(env.MODEL_ROUTER_PROVIDER || "omniroute").toLowerCase();
  if (!["omniroute", "openrouter"].includes(provider)) throw new Error("MODEL_ROUTER_PROVIDER debe ser omniroute u openrouter.");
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
