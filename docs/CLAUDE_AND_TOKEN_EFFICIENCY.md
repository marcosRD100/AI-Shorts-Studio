# Claude + AI Shorts Studio: assistant routing and token efficiency

## Purpose

Use Claude as one optional assistant in a multi-model workflow without making the product depend on Claude or pretending that Claude's normal chat app is a video-rendering engine.

## Three distinct Claude roles

1. **Claude normal (claude.ai):** a user-facing creative partner for brainstorming, script critique, dialogue and prompt refinement. It is opened as an external service. The normal chat app is not an embeddable API and this project must not scrape, automate, or claim to control a user's Claude session.
2. **Claude API:** an optional server-side provider for in-app text tasks. It requires the user's own Anthropic API key and may incur separate API charges. Never assume a Claude chat subscription includes API credits.
3. **Claude Code:** an optional development agent used by the project maintainer to inspect, write, test and improve repository code. It is not a video model and its availability depends on the user's own installation and plan.

## Token-efficient model routing

Route each task to the least expensive suitable provider, based on configured availability, quality requirements, privacy and user budget:

| Task | Preferred route | Fallback |
|---|---|---|
| Short title variants, tags, formatting | Small/fast configured text model | Local model or deterministic templates |
| First-draft short script | Free/local model if available | Claude API only when configured and approved |
| Complex story, dialogue and continuity | Strong configured model (Claude optional) | Split into smaller scene-level tasks |
| Prompt conversion for a known video model | Local prompt templates | Small/fast text model |
| Code changes and test repair | Claude Code or OpenCode, when installed | Existing development workflow |
| Video rendering, compositing and encoding | Remotion / HyperFrames / Three.js / FFmpeg / connected video model | Never send rendering to a text-only assistant |

A provider is eligible only when it is actually configured and its status check succeeds. A directory entry or website link is not a connected provider.

## Token and cost saving rules

- Keep a compact project brief: audience, format, style bible, character bible, language, duration and approved constraints.
- Store reusable channel, character and style bibles once; send only relevant excerpts for each scene.
- Use structured JSON outputs with strict schemas and request only fields needed by the next stage.
- Generate an outline first; expand only approved scenes instead of repeatedly regenerating the entire script.
- Cache deterministic outputs using a hash of prompt, model, settings and source version. Invalidate cache when any of those inputs change.
- Deduplicate identical requests and avoid parallel calls that do the same work.
- Summarize long research into cited notes, preserving source URLs and dates; pass the summary rather than the full browsing transcript.
- Set per-task input/output token limits, retry limits, timeouts and an explicit per-job budget.
- Use one primary writer and one focused reviewer; do not send every scene to several models for redundant reviews.
- Ask for targeted revisions (for example, rewrite scene 3's hook) rather than asking for a full rewrite.
- Track estimated and actual usage by provider, task and job when the provider returns usage metadata.
- If the budget is reached, stop paid calls and offer a local/free fallback or ask the user before continuing. Never silently incur charges.
- Never claim that prompt compression creates extra provider credits or bypasses rate limits.

## Provider security and consent

- API keys belong only in server environment variables or a local secrets file excluded from Git. Never expose keys in React, logs, browser storage, source control or generated project files.
- Do not add a default Anthropic key, paid API call, cloud GPU, or third-party account connection.
- Show provider, model, estimated cost/usage where available, and whether content leaves the device before a paid or external call.
- User must explicitly configure and approve paid providers. No automatic spending.
- Do not upload private footage, voice recordings or personal data to a third-party provider without explicit user approval.
- Normal Claude chat, Claude API and Claude Code must be represented as separate capabilities in UI and documentation.

## Recommended workflow

1. Load the compact channel and project brief.
2. Research only what is needed; save dated source notes.
3. Use a configured low-cost/local model for simple classification and first drafts.
4. Escalate only difficult creative decisions to Claude API if the user configured it and approved the cost; otherwise use another available model or ask the user.
5. Generate a structured scene plan and character/style bible.
6. Render with the selected video/composition engine; text models do not render video.
7. Run one targeted quality review, then fix only the failing scenes.
8. Report actual provider usage, render status and any unconnected features honestly.

## Current implementation status

This document defines the intended routing and safety rules. It does **not** itself connect Claude, grant Claude tokens, install Claude Code, create API credits, or enable video generation. The existing provider directory lists Claude normal and Anthropic API as separate options; those listings are not live integrations. A real integration still needs a server-side provider adapter, configuration/status UI, usage accounting, tests and user-supplied credentials.
