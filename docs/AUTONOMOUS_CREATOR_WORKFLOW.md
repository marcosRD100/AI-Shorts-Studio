# Autonomous creator workflow and channel operating system

This document describes how AI Shorts Studio should apply the reusable `.agents/skills/youtube-growth-producer/SKILL.md` skill.

## User experience target

The user gives a broad request such as "make a Short about AI" and the studio should automatically:
1. Load the channel profile and previous creative decisions.
2. Check current public trend signals and cite dated sources.
3. Select a topic, original angle, narration style, and suitable animation language.
4. Produce a brief, script, shot list, prompts, narration plan, captions, title, and thumbnail direction.
5. Run generation and editing through configured providers/tools.
6. Validate the rendered result and request approval before publication.
7. Learn from analytics after publication when an authorized data source is connected.

The user should not need to repeat the seven strategy prompts for each video.

## Skill coverage

| Area | Required behavior |
|---|---|
| Channel plan | Positioning, audience, pillars, competition, calendar, 30/60/90-day roadmap |
| Niche | Demand evidence, monetization fit, competition, evergreen potential, differentiation, idea bank |
| Scripts and packaging | Hooks, scripts, story arcs, titles, thumbnails, retention structure |
| Discovery | Explain impressions, CTR, retention, watch time, suggested/browse/search/Shorts discovery |
| Production | Research, script, voice, assets, animation, edit, captions, sound, repurposing |
| Monetization | YPP, ads, affiliates, sponsorships, products, courses, memberships, newsletter |
| Analytics | Weekly/monthly reviews, experiments, retention, traffic, subscriber conversion |

## Proactive trend research

Trend research should be initiated automatically when a new content idea is requested or when a scheduled research run is configured. It should inspect only sources that are actually accessible:
- YouTube public trend/search surfaces and official YouTube Data/Analytics APIs when authorized.
- Public TikTok trend surfaces and official APIs when access is available.
- Public Instagram/Meta trend surfaces and official APIs when access is available.
- Search trends, public creator examples, public discussions, and reputable industry reporting.

Every report should show the date checked, source links, observed evidence, geography/language where known, and confidence. A trend is a signal for an original concept, not permission to copy a creator.

Do not claim to monitor private feeds or "all social networks" when no connection exists. If access is limited, say which sources were checked and which could not be accessed.

## Trend dimensions to inspect

- Topic and search interest.
- Short/long-form format and storytelling pattern.
- Opening hook and pacing.
- Narration delivery: energy, cadence, pauses, warmth, clarity, language.
- Animation and visual language: 2D, 2.5D, 3D, infographic, typography, mixed media, cinematic, character-led.
- Sound category and licensed audio availability.
- Audience questions and recurring comments.
- Saturation, originality opportunities, and shelf life.

For voices, recommend broad performance traits and licensed voices; do not clone a real creator's identifiable voice without authorization.

## Persistent channel profile

The application should eventually store a versioned channel profile containing:
- Channel name, promise, niche, audience, geography/language, tone, and brand rules.
- Content pillars and repeatable series.
- Preferred formats, aspect ratios, duration ranges, visual styles, narration languages, and voice traits.
- Production constraints, budget ceiling, available hardware, and connected providers.
- Approved music/asset libraries and rights notes.
- Publishing accounts and permission scopes (never raw tokens in the profile).
- Past ideas, published URLs, experiment log, and analytics snapshots.

Ask for missing profile fields only when they block the current task. Do not overwrite established decisions silently.

## Scheduling and approval

- A background research schedule can be added only when a persistent backend/scheduler exists.
- Video creation can run unattended only when the queue, worker, storage, provider credentials, and failure recovery are configured.
- Publishing must pause for explicit user approval of the final video, title, description, thumbnail, destination, and timing.
- Never treat a target like 10–15 Shorts or 3–4 long videos per day as a guaranteed throughput. Measure render time, provider limits, quality, and review capacity first.

## Integration requirements

This specification does not itself connect platforms. Implementations need:
1. Server-side provider adapters and secret storage.
2. Authorized official APIs or compliant public research sources.
3. A persistent job queue and scheduler for background tasks.
4. Durable media storage and render workers.
5. OAuth and least-privilege permissions for account analytics/publishing.
6. Cost/usage limits and user approval gates.
7. Automated tests plus end-to-end validation with actual generated media.

Until those exist, label each step as one of: available locally, prepared as a workflow, requires provider setup, requires account authorization, or not implemented.

## Operational success criteria

- The same channel context is reused across sessions without re-prompting.
- Research claims have source/date and never fabricated metrics.
- Every video begins with a concept and audience promise.
- Narration, visuals, and editing are specified together, not as disconnected assets.
- A quality checklist is completed before approval.
- The system learns from actual analytics rather than generic guesses.
- No public post or paid action occurs without explicit authorization.


## Video engine selection
For every production job, consult VIDEO_TOOLCHAIN.md. Select Remotion, HyperFrames, FFmpeg, video-use, Manim, Agent Video Toolkit or OpusClip according to the actual task and dependencies. Do not install all tools indiscriminately. Obtain explicit approval before cloud GPU use, paid APIs, account authorization, or transferring source footage to a third-party transcription service. Record actual integration status and verify a rendered sample before claiming success.
