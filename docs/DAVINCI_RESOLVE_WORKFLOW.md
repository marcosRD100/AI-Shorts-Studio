# DaVinci Resolve handoff — AI Shorts Studio

## Purpose

DaVinci Resolve is the optional finishing and editorial workstation in the AI Shorts Studio pipeline. It complements, rather than replaces, the code renderers (Remotion/HyperFrames/Manim/Three.js), FFmpeg, and any separately connected generative video model.

Official product overview: https://www.blackmagicdesign.com/products/davinciresolve
Official developer documentation is bundled in Resolve: Help → Documentation → Developer → Scripting.

## Role in the pipeline

1. AI Shorts Studio researches, scripts, storyboards and creates a shot/asset manifest.
2. A suitable renderer or connected video model creates the visual shots.
3. The studio assembles a first cut and prepares a Resolve handoff folder.
4. DaVinci Resolve is used for editorial refinement, color, Fusion compositing/titles, Fairlight sound mix and final delivery.
5. The rendered master is checked with FFprobe/FFmpeg and returned to the project output folder.

Resolve is not itself a text-to-video generator. Do not label a Resolve grade, effect or edit as AI-generated footage.

## Deliverables to prepare for a Resolve handoff

Create one folder per job, for example:

```text
renders/<job-id>/resolve/
  master_reference.mp4
  media/
  audio/
    narration.wav
    music.wav
    sfx/
  captions/
    subtitles.srt
  graphics/
  manifests/
    edit_decision.json
    media_manifest.json
  README.txt
```

Rules:
- Never move, overwrite or delete the user's original media. Copy or reference assets into a job folder.
- Keep stable filenames and relative paths; include duration, frame rate, dimensions, audio sample rate, language, source and rights/attribution for each asset in the manifest.
- Preserve clean source audio and narration/music/SFX as separate stems when available.
- Provide an SRT subtitle file and a text transcript where available.
- Include a reference master so the timeline can be compared with the intended edit.
- Do not generate an FCPXML/AAF/EDL and claim it is valid unless it is schema-checked and successfully imported in a real Resolve version. Interchange formats have different feature support; verify transitions, effects, speed changes, titles and media relinking after import.
- If a reliable interchange timeline is not available, provide organized media, stems, captions and a reference master for a safe manual conform.

## Editing and finishing checklist

### Project setup
- Match timeline frame rate to the project manifest before editing.
- Default social master: 1080 × 1920, 30 fps, progressive, square pixels.
- Default horizontal master: 1920 × 1080, 30 fps.
- Confirm frame rate, resolution, color management and audio settings before import; changing frame rate after timeline creation can be disruptive.
- For the user's 8 GB RAM Windows laptop, start with proxy/optimized media and a short low-resolution test. Close other heavy applications and avoid simultaneous model generation, browser rendering and Resolve rendering. Actual performance depends on GPU, VRAM, storage and codec.

### Edit page
- Tighten pauses and dead air without cutting words unnaturally.
- Make the first seconds immediately understandable.
- Maintain visual continuity, screen direction, shot variety and readable mobile-safe captions.
- Use J-cuts/L-cuts and transitions only when they improve story flow.
- Check that overlays and subtitles do not cover faces or platform UI safe zones.

### Color page
- Correct exposure and white balance before creative grading.
- Match shots from the same scene before applying a look.
- Protect skin tones and highlight detail; avoid crushed shadows and excessive saturation.
- Apply a consistent, restrained look across the whole video.
- Do not apply a LUT blindly; inspect scopes and the actual footage.

### Fusion page
- Use for tracked titles, compositing, screen replacements, particles and custom motion graphics when a simpler Remotion/HyperFrames composition is insufficient.
- Keep Fusion comps lightweight and reuse templates.
- Use proxies/cache for complex comps; do not promise high-end 3D performance on low-memory hardware.

### Fairlight page
- Keep dialogue/narration intelligible and centered.
- Balance music and SFX below speech; automate ducking where suitable.
- Remove unwanted noise carefully without artifacts.
- Check peaks, loudness and stereo compatibility on headphones and phone speakers.
- Keep music/SFX licensing and source details in the media manifest.

### Deliver page / QC
- Export MP4 H.264, AAC stereo, 48 kHz, 30 fps for the default social delivery profile, unless the target platform or brief requires otherwise.
- Shorts: 1080 × 1920; horizontal: 1920 × 1080.
- Validate actual output metadata with FFprobe; do not trust only the export preset name.
- Watch the exported file from beginning to end when feasible. Inspect the opening, transitions, captions, audio sync, final frame and any generated/AI shots.
- Check for missing media, black frames, frozen frames, clipped dialogue, subtitle typos and unintended silence.
- Retain a high-quality intermediate master when storage permits; generate platform copies from that master.

## Automation and scripting

DaVinci Resolve exposes a scripting API using Python and Lua, and workflow integrations. Scripts require Resolve to be installed and running, and external scripting permissions must be configured. API availability and permissions vary by Resolve version/edition and local installation; read the Developer documentation bundled with the installed version.

Security rules:
- Prefer local-only scripting. Never expose Resolve scripting on a public network.
- Use the least permissive external scripting setting that supports the workflow.
- Only execute reviewed scripts from this repository.
- Never run arbitrary code embedded in a downloaded project or media file.
- The agent must not alter or render the user's open project without explicit approval.
- If scripting is unavailable in the installed edition/version, fall back to a manual import/export handoff.

Do not hardcode Windows install paths as guaranteed. Resolve may be installed in a custom location. Detect it or ask the user to select the installation path; never modify system PATH or registry automatically.

## Optional automation roadmap

Implement in small, testable steps:
1. Detect whether Resolve is installed and report its version, without modifying settings.
2. Prepare the handoff folder, media manifest, subtitle file and reference render.
3. Add an opt-in local Resolve scripting adapter to create/open a project and import media.
4. Add a tested timeline-conform export format only after a sample round-trip succeeds.
5. Add opt-in render-queue automation with explicit confirmation before rendering.
6. Validate the Resolve export and return it to the studio.

Until each step is implemented and tested, label it planned/documented—not installed, connected or automated.

## Free vs Studio

Blackmagic Design offers a free DaVinci Resolve edition and a paid Studio edition. The official feature comparison lists some advanced AI features, additional effects and other capabilities as Studio-only. Build the default workflow around the free edition; never require a paid Studio feature. Confirm the current feature matrix for the user's installed release before depending on a particular effect or AI tool.

Official references:
- Product and edition comparison: https://www.blackmagicdesign.com/products/davinciresolve
- Fusion overview: https://www.blackmagicdesign.com/products/davinciresolve/fusion
- Developer docs: Help → Documentation → Developer inside DaVinci Resolve.
