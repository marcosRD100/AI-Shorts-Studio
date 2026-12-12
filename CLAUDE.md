# AI Shorts Studio — Claude Code project instructions

Read `AGENTS.md`, `.agents/skills/youtube-growth-producer/SKILL.md`, and `docs/VIDEO_TOOLCHAIN.md` before substantial coding or video-production work.

## Working style
- Work like a production agent: inspect the repo, make concrete changes, run checks, render a preview when possible, inspect the result, iterate, and report exactly what was tested.
- Do not stop at prompts or plans when code/assets can be produced with the available tools.
- Use the smallest suitable renderer. Remotion for React/code-driven compositions; HyperFrames for HTML/CSS timelines; Manim for math/science; Three.js for interactive/procedural 3D; FFmpeg for finishing and validation.
- Code-rendered animation is not generative AI footage. Use a connected generative video model for AI-generated moving footage, and disclose the actual provider/limitations.
- Keep the existing app architecture. Do not scaffold a second app into the repository root.

## Team roles
For substantial projects, delegate narrow tasks to available subagents:
- trend research and fact checking;
- script and storyboard;
- visual/motion direction;
- rendered-video quality control.
The lead agent must reconcile findings and own the final result. If subagents are unavailable, do the work sequentially.

## Safety, cost and approvals
- Never commit secrets or request credentials in chat.
- Do not connect accounts, transmit footage to third parties, use paid APIs/cloud GPUs, spend money, or publish without explicit approval.
- Never publish automatically. Prepare a reviewable package first.
- Do not mark a tool installed, connected or end-to-end tested without evidence.

## Validation
Run `npm test` and `npm run build` after code changes. For video jobs, render a short preview, inspect it, and validate final media with FFprobe/FFmpeg when available. Report any checks that could not be run.

## DaVinci Resolve
When Resolve is installed, use it as an optional final editorial/color/audio/VFX stage. Follow `docs/DAVINCI_RESOLVE_WORKFLOW.md`. First prepare a non-destructive handoff package; only automate Resolve through its local scripting API after detecting the installed version and verifying the connection. Never change an open project or start a render without explicit user approval. Default to the free edition and 1080p30 social delivery. Use proxies and sequential rendering on low-memory systems.
