# Model router setup

AI Shorts Studio now has a server-side OpenAI-compatible text-model adapter for OpenRouter and a local OmniRoute gateway.

## Local OmniRoute (default)
1. Install and start OmniRoute separately on the same Windows computer.
2. In its dashboard, connect only providers/models whose terms and quota you have checked, then create an OmniRoute API key.
3. Copy `.env.example` to `.env` and set `OMNIROUTE_API_KEY`.
4. Keep `MODEL_ROUTER_PROVIDER=omniroute` and the default local base URL `http://127.0.0.1:20128/v1`.
5. Start the local server and check `GET /api/models/status`.

OmniRoute's `auto` route can fail if no eligible model/provider is connected. "Free" availability is not guaranteed.

## OpenRouter alternative
Set `MODEL_ROUTER_PROVIDER=openrouter`, `OPENROUTER_API_KEY` and an available `OPENROUTER_MODEL`. Cloud requests may cost money. Do not add credits or enable paid usage unless the account owner approves.

## API
- `GET /api/models/status`: configured provider and a limited model list.
- `POST /api/models/chat`: validated text task using the configured provider.

Keys stay on the server and must never use a `VITE_` prefix or be committed. This adapter handles text chat only; it does not generate video. It does not silently switch to a paid provider.

## OpenCode
The repository contains OpenCode-compatible project instructions and a reusable skill. That is not the same as installing the OpenCode CLI or launching it on the user's computer. Install and run it locally when available; use this repository as its workspace. Do not put provider secrets in the repository.


## Claude collaboration (optional, disabled by default)
The server includes an optional direct Anthropic Messages API adapter and a two-model review endpoint:
1. Set `ANTHROPIC_API_KEY` locally in `.env` and choose `ANTHROPIC_MODEL`.
2. Configure the existing OmniRoute/OpenRouter text router separately as the independent reviewer.
3. Check `GET /api/models/claude/status`.
4. Send an explicit task to `POST /api/models/collaborate` with JSON `{"task":"Review the storyboard validation module and suggest a safe improvement."}`.
5. The endpoint asks Claude for a proposal, then asks the configured router to critique it. It returns both texts; it does not edit files or run commands.

**Billing and account note:** this uses the Anthropic API, not a Claude web subscription or Claude Code. API usage may be billed separately. Keep the key only in the local `.env`; do not commit it, put it in frontend code, or enable paid usage without the account owner's approval. The collaboration endpoint is opt-in per request and is not called automatically.


## Google Gemini (free tier)
1. Open Google AI Studio and create a Gemini API key: https://aistudio.google.com/apikey
2. Copy `.env.example` to a local `.env` file (never commit `.env`).
3. Set `GEMINI_API_KEY` in that local file. Keep `GEMINI_MODEL=gemini-3.5-flash-lite` to start with a model listed on Google's free tier.
4. Do not add a payment method or enable billing. Free-tier access has model and rate limits; if the quota is exhausted, wait or stop rather than upgrading.
5. Start the local server and check `GET /api/models/gemini/status`.

Endpoints:
- `POST /api/models/gemini`: send `{"messages":[{"role":"user","content":"..."}]}` for a Gemini text task.
- `POST /api/models/gemini/collaborate`: send `{"task":"..." }`. Gemini drafts a proposal and the separately configured OmniRoute/OpenRouter model reviews it. Both keys stay on the server. This does not modify files automatically.
- Gemini uses Google's native generateContent API. The key is sent from the server only and must never be exposed in frontend code.

Important: this makes Gemini available to the local app. It does not connect this ChatGPT conversation directly to Gemini or give Gemini permission to change the GitHub repository. ChatGPT can continue reviewing and editing the repository through the GitHub connection. Free-tier availability and quotas are controlled by Google and can change.
