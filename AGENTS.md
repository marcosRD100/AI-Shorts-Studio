# AI Shorts Studio — Agent instructions

These instructions apply to OpenCode and other coding agents working in this repository.

## Project goals
- Build a practical, Windows-friendly video creation and editing studio.
- Prefer free, local-first tools when they are realistic on consumer hardware.
- Keep real capabilities separate from mockups, catalogs, plans, and provider links.
- Never claim a model/provider is connected or a feature works unless the integration and tests prove it.

## Environment and commands
- Required Node.js: >=22.19.0.
- Install: `npm install`.
- Tests: `npm test`.
- Production build: `npm run build`.
- Full local development: `npm run dev:full`.
- HyperFrames checks/rendering are optional and require its browser/FFmpeg prerequisites.
- Keep the app bound to localhost unless a task explicitly requires otherwise.

## Engineering rules
1. Inspect the existing implementation and tests before editing.
2. Make the smallest coherent change; avoid broad rewrites and unrelated formatting.
3. Add or update automated tests for every server-side behavior and important validation path.
4. Run `npm test` and `npm run build` after changes. Report failures honestly; do not claim they passed if they were not run.
5. Keep secrets out of source, frontend bundles, logs, commits, and examples. Use environment variables and update `.env.example` with placeholders only.
6. Validate all client input on the server. Use fixed local service endpoints where intended, timeouts, size limits, safe temporary-file handling, and cleanup.
7. Do not introduce shell command interpolation for user input. Prefer argument arrays and `shell: false`.
8. Preserve existing API contracts and backward compatibility unless a task explicitly calls for a breaking change.
9. For media pipelines, validate outputs with FFprobe and handle missing audio, variable clip duration, and cleanup.
10. Do not silently add paid APIs, usage-based services, large model downloads, or accounts. Explain requirements and costs before integrating them.
11. Consider Windows paths and the project's modest-memory target. Avoid assuming a GPU or more than 8 GB RAM.
12. Do not add fake buttons or placeholder controls that imply working functionality.

## AI/video feature honesty
- A provider listed in the UI or documentation is not an integration.
- A workflow JSON file is not a working video model unless its required models and custom nodes are installed and tested.
- Lip-sync, per-character voices, character consistency, and autonomous publishing must only be marked complete after end-to-end implementation and tests.
- Social publishing must require explicit user review/approval; never publish automatically without a clear user action.
- Prefer local/offline options where feasible, and clearly label any optional cloud service.

## Content production agent behavior
- For channel strategy, trend research, scripts, storyboards, narration, animation direction, packaging, monetization, and analytics tasks, first load and follow `.agents/skills/youtube-growth-producer/SKILL.md`.
- Apply the skill automatically; do not ask the user to repeat its checklist for each video.
- Reuse the channel profile, creative decisions, and experiment history when available.
- Trend claims must have a dated source and evidence. Do not invent viral sounds, view counts, analytics, or platform access.
- Analyze public voice trends as delivery traits; do not clone an identifiable person's voice without authorization.
- Never publish, spend money, or connect accounts without explicit user approval.
- If tools or credentials are unavailable, prepare the best real deliverable possible and clearly label what remains blocked.

## Workflow
- Summarize the intended change before substantial edits.
- Inspect relevant files and current Git history first.
- Keep commits focused and provide a concise summary of changed files, tests run, and known limitations.


## Video toolchain routing (automatic)
Before editing or generating video, load docs/VIDEO_TOOLCHAIN.md and select the smallest suitable toolchain. Do not ask the user to name the tool.
- Remotion: React/code-based motion graphics and deterministic compositions.
- HyperFrames: HTML/CSS/JS motion graphics, captions and overlays.
- ffmpeg-skill: local media editing, audio processing, subtitles, exports and QC.
- video-use: conversational edit of supplied footage; requires ElevenLabs transcription approval.
- Manim: science/math/algorithm explainers; select one Manim skill only.
- Agent Video Toolkit: optional end-to-end orchestration; estimate cloud compute cost first.
- OpusClip: optional long-to-short repurposing; API/service access and possible cost, never assume free.
Keep the toolchain status honest: documented, skill present, installed locally, connected, or end-to-end tested. Never claim installed/connected/rendered without evidence. Do not install every dependency automatically, particularly on low-memory Windows hardware.


## Remotion routing
For React/code-driven animation, explainers, promos, kinetic typography and data-driven templates, prefer the official Remotion Agent Skills. In an existing Remotion project, use `npx remotion skills add`. Do not run `create-video` in this existing Git repository; it scaffolds a separate blank app. Do not assume remote GitHub edits have installed local packages or skills. Preserve HyperFrames as the current HTML-based engine and integrate a Remotion renderer only after an end-to-end sample is tested. Community Remotion skills are candidates for review, not automatic additions.


## Agent orchestration
When the task is substantial, use focused subagents if the runtime supports them: trend research, script/storyboard, visual motion direction, and video QC. Give each a narrow brief and require evidence or concrete deliverables. The producer remains accountable for synthesis and correctness. If subagents are unavailable, perform the same stages sequentially. Do not claim subagents ran unless they actually ran.

Use Claude Code's root `CLAUDE.md` for Claude-specific persistent guidance; keep `AGENTS.md` as the cross-agent instructions. MCP servers and hooks are optional and must be reviewed/tested before being described as connected or active. Hooks may run local validation only; never silently publish, spend money, upload or transmit user media.

 
## DaVinci Resolve finishing integration
Use `docs/DAVINCI_RESOLVE_WORKFLOW.md` for the handoff contract. Resolve is the optional professional finishing stage for editing, color, Fusion and Fairlight—not a text-to-video model. Prepare organized media, clean audio stems, captions, manifests and a reference master. Prefer the free edition and avoid Studio-only features by default. Resolve automation is opt-in, local-only, and must be tested against the installed version; never claim an import, timeline, script connection or render succeeded without actually verifying it. On 8 GB RAM, use proxies/short drafts and avoid concurrent heavy renders.
