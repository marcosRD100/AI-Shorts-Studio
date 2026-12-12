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
