# Recommended stack for AI Shorts Studio

## Selected components

This project should not attempt to integrate all 50 catalog entries. The practical stack is:

1. **Runway Dev API** as the first hosted video integration. Its Model Router and unified API can expose multiple model families behind one provider adapter. It is usage-billed; the application must show an estimate/confirmation before paid jobs.
2. **Kling 4.0 API** as an optional dedicated provider when its references, keyframes, or video quality outperform the selected Runway route. It is billed by generated duration and resolution.
3. **LTX-2.5** as an advanced open-model path for multi-shot generation and synchronized audio/video, preferably on a remote GPU. The official local system requirements list at least 32 GB GPU VRAM and 32 GB system RAM, so do not recommend local installation on entry-level laptops.
4. **Wan 2.2 through ComfyUI** as an alternative open-model workflow for a separately provisioned GPU. ComfyUI is the workflow runner, not the model itself.
5. **HyperFrames + FFmpeg** as the project's composition and export layer. Keep final delivery at 1920x1080 or 1080x1920, 30 FPS, H.264/AAC after source generation.
6. **Piper** as the no-API-cost local TTS option, with separate Spanish and English voice models.
7. **Hedra** as an optional specialist for expressive talking characters, not the default engine for every shot.
8. **CapCut** as an optional external manual editor; it is not required for the built-in export pipeline.

## Integration order

- Phase A: keep the existing ComfyUI, Piper, HyperFrames, and FFmpeg local workflow working.
- Phase B: add one secure backend provider adapter for Runway Dev. Store credentials only in server environment variables; never in Vite variables, browser storage, or GitHub.
- Phase C: add explicit per-job cost estimates and user confirmation, then implement Kling as a second adapter only if useful.
- Phase D: add LTX-2.5 and Wan workflow presets only after a compatible remote GPU endpoint is configured.
- Phase E: evaluate Hedra for a separate talking-character workflow.

## Safety and cost controls

- No provider key or secret may be committed to the repository or exposed to the browser.
- No paid job may start without a visible provider, model, duration/resolution, estimated cost, and explicit confirmation.
- Never auto-publish generated content. Keep social posting user-approved.
- Provider links in the catalog are not evidence of a working integration.
- Keep a fallback local procedural editor so the app remains usable when cloud providers are unavailable.

## Source references

- LTX-2.5 model capabilities: https://docs.ltx.io/models/ltx-2-5
- LTX-2.5 local system requirements: https://docs.ltx.io/open-source-model/getting-started/system-requirements/
- Kling API overview and model capabilities: https://kling.ai/document-api/quickStart/productIntroduction/overview
- Runway Dev pricing and Model Router: https://dev.runwayml.com/pricing
- Wan 2.2 repository: https://github.com/Wan-Video/Wan2.2
- HyperFrames: https://github.com/heygen-com/hyperframes
- Piper: https://github.com/rhasspy/piper
