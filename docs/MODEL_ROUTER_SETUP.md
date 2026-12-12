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
