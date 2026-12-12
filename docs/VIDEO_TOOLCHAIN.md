# AI Shorts Studio — Video toolchain and agent skill routing

This is the decision guide for choosing video tools. It is not a claim that every dependency is installed. Prefer the simplest tool that produces the required visual quality, verify it locally, and do not run multiple render engines for the same task unless there is a clear benefit.

## Default routing

| Tool | Best use | Runtime / access | AI Shorts Studio policy |
|---|---|---|---|
| [Remotion](https://www.remotion.dev/) + [official Remotion skills](https://www.remotion.dev/docs/agents/skills) | Programmatic motion graphics, explainers, promos, data-driven and repeatable compositions | Node/React; official skill works with Claude Code, Codex and OpenCode; command: npx remotion skills add | Use for reusable React/code-based compositions and deterministic timelines. Check current licensing before commercial use. |
| [HyperFrames](https://github.com/heygen-com/hyperframes) | HTML/CSS/JS motion graphics, overlays, animated captions, subtitles and deterministic MP4 rendering | Open-source Apache-2.0 core; Node.js 22.19+ and FFmpeg; skills via npx skills add heygen-com/hyperframes or npx hyperframes skills update; Claude plugin available | Preferred for HTML-based overlays and fast social-video assembly. Local core is free; hosted/Pro model features may cost money. Existing project integration must be tested before claiming complete. |
| [video-use](https://github.com/browser-use/video-use) | Conversational editing of supplied footage: remove filler/dead air, grade segments, subtitles, overlays and iterative revisions | FFmpeg, Python/uv and ElevenLabs API key for transcription; transcription sends media/audio to ElevenLabs | Optional editorial mode for real footage. Do not upload user footage to a third party without explicit approval. Keep API key out of Git. |
| [ffmpeg-skill](https://github.com/kajisho5/ffmpeg-skill) | Precise local edits: cut, join, reframe, silence removal, captions, overlays, audio, loudness, sync, platform export and checks | FFmpeg 6.1+, Python 3.10+, no cloud or API key; 42 tools, MCP exposes a smaller default set | Preferred local post-production and validation engine. Use originals read-only and verify outputs. |
| [Manim — Yusuke710](https://github.com/Yusuke710/manim-skill) | High-quality mathematical/scientific explainers, narration-synced visualizations and 3Blue1Brown-like scenes | Python/Manim, uv, Cairo and optional LaTeX; local Kokoro TTS is supported | Choose for science/math/algorithm content, not generic live-action edits or general 3D characters. |
| [Manim — vumichien](https://github.com/vumichien/manim-skill) | Multi-role pipeline for research/math concept animations | Claude Code plugin, Manim Community and Windows/Python prerequisites; inspect setup before use | Alternative Manim workflow; do not install both Manim skills by default. Select one after testing on the target machine. |
| [Agent Video Toolkit](https://github.com/digitalsamba/agent-video-toolkit) (formerly Claude Code Video Toolkit) | End-to-end script, voice, visuals, templates, captions, QC and rendering; supports Claude Code, Codex and OpenCode | Node 22+, uv; optional cloud GPU providers and storage; open models but GPU compute can incur cost | Evaluate as an orchestration/reference toolkit. Do not enable cloud GPU or paid services without cost estimate and explicit user approval. |
| [OpusClip skills](https://github.com/opus-pro/opus-skills) | Repurpose long-form videos into short clips; optional style-copy workflow and media generation | Official OpusClip API/CLI and user API key; beta and pricing may differ from web app | Optional integration only. Do not make it the default or promise free usage. User must approve account authorization and any cost. |

## Tool-selection rules

1. Code-built motion graphics / branded explainers: Remotion when the project already uses React and needs precise timeline composition; HyperFrames when HTML/CSS overlays or an existing HyperFrames workflow is the faster fit.
2. Editing user-supplied footage: start with local ffmpeg-skill for deterministic edits. Use video-use when the conversational editorial workflow, transcript-aware cuts and color grading materially help and the user approves ElevenLabs transcription.
3. Scientific / mathematical visual storytelling: choose one Manim skill. Prefer Yusuke710 for the narrated local Kokoro workflow; consider vumichien when its multi-agent Claude Code pipeline is specifically useful.
4. Full production orchestration: evaluate Agent Video Toolkit for an end-to-end brief-to-render job, but show a cost estimate before any cloud GPU submission.
5. Long-video repurposing: OpusClip is optional and requires its API/service access; use local transcript + FFmpeg/Remotion/HyperFrames alternatives when the user wants a no-paid-service workflow.
6. Do not render the same video in multiple engines just because they are installed. Pick one primary compositor, then use FFmpeg for final muxing, audio mastering, format conversion and validation when appropriate.

## Common production pipeline

Research + concept → script/storyboard → choose visual engine → generate/record assets → voice and captions → edit/compose → FFmpeg finishing → QC → user approval → publish.

Keep a single project manifest with selected engine/version, input assets and rights/source, scene timing and aspect ratio, voice provider and data-transfer status, render profile, tool versions, output path and QC findings.

## Hardware and cost guardrails

- Target the user's modest Windows laptop (8 GB RAM): avoid assuming a dedicated GPU or running multiple heavyweight renderers concurrently.
- Prefer local FFmpeg, HTML/CSS/Remotion compositions and low-memory workflows for post-production.
- Manim/Remotion can still consume CPU/RAM; test a short low-resolution draft before a long render.
- Do not download large models or install all toolkits automatically. Inspect dependencies, disk footprint, license, security and platform support first.
- No API key, account connection, cloud GPU, paid plan or usage-based job without explicit user approval.
- A free/open-source editor does not mean AI video generation or cloud rendering is free.

## Integration status labels

Use exactly one status per tool:
- **Documented** — source and usage guidance are recorded here.
- **Skill present in repository** — its actual skill files are checked into this repo.
- **Installed locally** — dependencies are installed in the user's environment.
- **Connected** — a valid provider/API/account connection exists.
- **End-to-end tested** — a real sample was rendered and output inspected.

Do not promote a tool from one status to another based on a README, star count, prompt, or placeholder UI. Keep source links and last review date current.


## Remotion — official code-animation workflow

Remotion is an additional primary option for React/code-driven animation, explainers, promos, kinetic typography and repeatable video templates. Official agent skills support Claude Code, Codex and OpenCode. Prefer the official Remotion skill set over copying multiple overlapping community skills.

Official references:
- Agent Skills: https://www.remotion.dev/docs/agents/skills
- CLI: https://www.remotion.dev/docs/cli/skills
- Create project: https://www.remotion.dev/docs/cli/create-video
- Claude Code plugin: https://www.remotion.dev/docs/agents/claude-code-plugin

Correct clean-project bootstrap (run in a new folder, not inside this existing Git repository):
```bash
npx create-video@latest --yes --blank --skills my-video
cd my-video
npm run dev
```
For an already-created Remotion project, install/update the official skills from that project's root:
```bash
npx remotion skills add
```
For this existing AI Shorts Studio repository, do not scaffold a second blank app into the repo root. First implement and test a dedicated Remotion composition/renderer integration, keeping the existing Vite app and HyperFrames workflow intact. Only then add Remotion as a project dependency and wire a renderer script/API route. Do not claim that the CLI skill command was executed: this repo is being updated remotely and no local terminal is attached.

Claude Code official plugin (optional; Claude-specific, not required for OpenCode):
```bash
claude plugin marketplace add remotion-dev/claude-code-plugin
claude plugin install remotion@remotion
```
Restart Claude Code after installation. In OpenCode, use the official shared Agent Skills via `npx remotion skills add`; do not assume Claude's plugin marketplace commands work in OpenCode.

### Community skills to evaluate, not blindly stack
- `davila7/claude-code-templates` (Remotion skill)
- `affaan-m/ecc` (remotion-video-creation)
- `digitalsamba/agent-video-toolkit` (includes FFmpeg-oriented workflows)

Treat these as alternatives/reference material. Review source, license, maintenance, dependencies, overlap and security before adopting. Keep one canonical Remotion skill set to avoid conflicting instructions. Agent Video Toolkit is already listed in VIDEO_TOOLCHAIN.md; avoid duplicating its FFmpeg skill if ffmpeg-skill is already selected.

### Remotion job-selection rules
Use Remotion when the video needs precise React-driven scene layouts, animated text, charts, explainers, transitions or data-fed templates. Use HyperFrames for HTML/CSS overlay-centric timelines when that path is simpler. Use Manim for math/science visuals. Use FFmpeg for final muxing, audio normalization, subtitles and export validation. A Remotion composition is not a text-to-video model: it renders authored code/assets and does not itself generate photorealistic AI footage or voices.


## Claude Code-style agent workflow (portable to OpenCode/Codex where supported)

AI Shorts Studio should behave like a coding agent operating a production pipeline, not like a chatbot that only returns prompts. The target loop is:

1. User gives a natural-language brief.
2. The producer agent loads the channel profile and this skill, resolves the format and production constraints, and creates a job brief.
3. Specialized agents may work in parallel on research/fact-checking, script/storyboard, visual direction, and packaging/QC when the runtime supports subagents. Each receives a narrow task and returns structured findings; the producer remains responsible for resolving conflicts and final decisions.
4. The producer writes the actual composition/project files (Remotion, HyperFrames, Manim, Three.js or another selected renderer), assets manifest, captions and voice instructions.
5. A preview is rendered. The agent inspects available preview frames/output using real tools, fixes defects, and repeats until the quality gate passes or a blocker is reported.
6. FFmpeg performs final finishing where appropriate; FFprobe and automated checks validate codec, dimensions, frame rate, duration, audio and file integrity.
7. The user receives the preview and a concise change summary. Publishing and paid external actions always require explicit approval.

### Persistent project instructions
- Keep project-wide coding and production rules in `AGENTS.md` for OpenCode/compatible agents.
- Keep Claude Code-specific persistent guidance in the root `CLAUDE.md`; it should point to the canonical creator Skill and toolchain docs rather than duplicating their entire contents.
- Keep reusable production knowledge in `.agents/skills/youtube-growth-producer/SKILL.md` and mirror it to the Claude/OpenCode skill directories when changed.
- Keep job-specific choices in a per-video manifest, not in persistent instructions.

### Suggested subagents
Use these as focused roles, not as a requirement to spawn agents for every tiny task:
- **trend-researcher**: gather dated public evidence, competitor examples and source links; never invent metrics.
- **script-storyboard-editor**: create a fact-checked hook, script, scene timing and continuity plan.
- **visual-motion-director**: choose the renderer and define camera, animation, typography, palette and character continuity.
- **video-qc-editor**: inspect rendered output, validate technical properties and report specific defects; must not mark uninspected output as approved.

The producer agent owns orchestration, deduplication, final synthesis and user communication. If subagents are unavailable, perform the same roles sequentially.

### MCP and external tools
MCP servers are optional adapters for specific capabilities (research, media storage, transcription, analytics or publishing). Connect only the server needed for the current task. Review its source, permissions, data handling and costs; use least-privilege access; keep credentials in local environment variables or the user's secure settings. Never commit tokens or ask the user to paste secrets into chat. No MCP server means the workflow should degrade gracefully to local tools and supplied files.

### Hooks and automation
Hooks may run deterministic checks at defined lifecycle points (for example, after a render: FFprobe metadata check; before delivery: test for missing assets/captions). Hooks should be short, local, documented and fail safely. Do not use hooks to publish, spend money, upload media, delete source files or transmit user content to external services. Such actions require explicit user approval. Never claim hooks are active until their configuration and execution have been tested locally.

### Preview and iteration
Use a live preview when the chosen renderer supports it (for example, Remotion's `npm run dev`); otherwise render a short draft. Accept iterative natural-language edits such as “speed up the opening”, “change the palette”, or “make captions larger”, translate them into specific composition changes, then preview again. Keep source composition and render settings reproducible so text/data/brand updates do not require rebuilding the whole project manually.

### Capability boundary
Remotion/Three.js/CSS/Manim render code-authored visuals; they are not by themselves generative video models. Runway/Kling/Veo or another connected generative model is needed for AI-generated moving footage. Voice generation requires a real local or connected TTS engine. The agent must state which path produced each asset and never imply that code rendering generated photorealistic footage.

 
## DaVinci Resolve finishing integration
Use `docs/DAVINCI_RESOLVE_WORKFLOW.md` for the handoff contract. Resolve is the optional professional finishing stage for editing, color, Fusion and Fairlight—not a text-to-video model. Prepare organized media, clean audio stems, captions, manifests and a reference master. Prefer the free edition and avoid Studio-only features by default. Resolve automation is opt-in, local-only, and must be tested against the installed version; never claim an import, timeline, script connection or render succeeded without actually verifying it. On 8 GB RAM, use proxies/short drafts and avoid concurrent heavy renders.
