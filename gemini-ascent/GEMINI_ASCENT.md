# Gemini — The Ascent

## Give this task to Codex

> Read GEMINI_ASCENT.md in the gemini-ascent folder. Run the supplied reference site locally and inspect this repository, including its existing instructions. Implement the Gemini homepage in the actual app, using the reference artwork, route geometry, interactions, and copy. Preserve unrelated pages, working integrations, and the existing build system. Work through implementation, browser testing, and fixes. Show me the finished preview, changed files, test results, and any remaining launch decisions. Leave production deployment to me.

## What to open

This handoff includes a working snapshot of the private [Gemini mockup](https://gemini-the-ascent.omer-6g.chatgpt.site). No account, API key, or package install is needed for the reference. The included files are the source of truth for appearance and timing. The live URL is optional.

Extract the ZIP into the project workspace. Keep the resulting folder named `gemini-ascent`. Run these commands from the directory containing that folder. Use another free port if necessary.

```sh
node gemini-ascent/verify-reference.mjs
python3 -m http.server 4173 --bind 127.0.0.1 --directory gemini-ascent/reference
```

Open [the local reference](http://127.0.0.1:4173/) in a browser. Serve the actual app on another port for comparison. If Python is unavailable, use the project's existing static file server. The verification script checks files and syntax only. It does not exercise a browser.

| File in the handoff | What to reuse |
| --- | --- |
| `reference/index.html` | Page structure, navigation, vector symbols, studio and project dialogs, copy for the opening scene |
| `reference/style.css` | Type, color, spacing, controls, motion, viewport rules and reduced motion |
| `reference/journey.js` | 13 chapters, mountain coordinates, paths, camera, input handling, sound and email draft |
| `reference/orbits.js` | WebGL shaders, starfield, planet lighting and image fallback |
| `reference/assets/` | Mountain images, seven planet textures, seven pre-rendered planets, mark, fonts and license files |

## Implementation scope

Build the public-facing homepage for Gemini, an AI-native software studio. The visitor brings an idea. The ascent shows how Gemini can reduce the time and cost of testing it, building it, and getting it into people’s hands. The view from orbit opens into six examples of what AI could make possible. End with a simple invitation to describe a project.

1. Inspect the repository, current homepage, router, package manager, design system, forms, analytics, metadata, tests, and local instructions. Identify any working features that must survive the change. Preserve work already in progress.
2. Open the local reference at desktop and phone sizes. Inspect base camp, a middle stop, launch, Earth, Saturn and Pluto. Capture local comparison screenshots if the environment supports them.
3. In an empty project, use the supplied HTML, CSS, JS and assets as the starting site. In an existing app, integrate into the real homepage entry point. Reuse its framework and styling conventions. Keep existing public routes, language support, legal content, SEO, contact handling and analytics consent intact.
4. Keep the reference separate from the shipping entry point. Copy only needed runtime files into the appropriate source and public asset directories. Retain the font license files. Do not leave the homepage dependent on the handoff directory, the private URL, or a local test server.
5. In a component-based app, isolate the scene renderer from content and navigation. Initialize browser APIs after mount. Clean up animation frames, resize and scroll listeners, timers, audio nodes and WebGL resources when leaving the page. Keep continuous frame updates out of framework render state. Scope full-screen styles and scroll behavior to the landing page.
6. Finish the implementation and run the actual project checks. Resolve issues found in comparisons. Keep the preview available for review. Do not deploy to production or change DNS as part of this task.

## Art direction

The opening frame is a full-viewport Swiss alpine landscape at twilight. Keep the upper left dark and quiet. The peak sits near 70% of desktop width with warm light across its right face. The bright winding trail draws the eye from the lower ridge to the summit. The two-line headline reads **Build the / impossible.** Its final orange dot echoes the trail.

- Use the supplied geometric mark and lowercase Gemini wordmark. Keep Process, Beyond Earth and Studio in the desktop header. Start a project remains visible on small screens.
- Use Inter for the large headline and body copy, DM Mono for small location details, white text, deep navy shadows and ember orange `#FF6939`. Match exact rules in the stylesheet before refining.
- Preserve the edge-to-edge scene, generous space, restrained controls and readable text. Avoid card grids, generic AI icons, decorative dashboards and stock imagery.
- On phones, place the headline and action above the primary mountain detail, with the summit on the right. Reframe the image and route together. Keep bottom controls above the safe area. Account for browser address-bar movement and the on-screen keyboard.

## The journey

Use the full copy from the reference. The stops are creative milestones. They do not describe a hiking route. The space examples are speculative product ideas, not claims about shipped client work. Avoid invented costs, delivery times, testimonials or performance numbers.

| Stop | Visitor takeaway | Mountain point in the 1672 × 941 reference |
| --- | --- | --- |
| Base camp | A founder can start with one difficult problem | 1108, 747 |
| Discovery | An interview-backed product brief | 1030, 629 |
| Prototype | A clickable flow tested before a full build | 1184, 488 |
| Engineering | Engineers own architecture and review AI-assisted code | 1081, 385 |
| Testing | Real devices, unusual inputs, accessibility and failures | 1193, 265 |
| Launch | A staged release and a feedback plan | 1170, 144 |
| Earth | Introduce the AI singularity as a possible future | — |
| Mars | Rehearse a job interview with a personal language tutor | — |
| Jupiter | Test workshop layouts before buying equipment | — |
| Saturn | Help a solo maker prepare a quote and delivery plan | — |
| Uranus | Let software adapt its interface to individual needs | — |
| Neptune | Help researchers locate evidence in ocean recordings | — |
| Pluto | Explore a family audio archive, then invite the visitor’s idea | — |

### Motion and navigation

- Start at base camp. Support native scrolling, touch, the primary action, clickable trail stops, route map, planet selector, arrow keys, Page Up, Page Down, Home and End. Every chapter should be reachable in both directions. Keep ordinary keyboard navigation and form editing intact.
- Retain the reference Bézier segments in `corners`. The image, glow, moving highlights and clickable points must share one coordinate transform. Use the source coordinate system even when loading the 3840 × 2160 file. Avoid positioning points independently by viewport percentage.
- Preserve the camera movement and changing output at every stop. The reference uses a scroll distance of approximately 79% of the viewport per stop, 950 ms for a typical adjacent move, 1190 ms around the summit and a short fade for distant jumps. Users must be able to interrupt transitions.
- As the summit falls away, reveal Earth. Remove all mountain markers and their focus targets when entering space, including on direct jumps. Keep planetary texture, lighting, orbital motion, Saturn’s rings and the selected planet in sync. Preserve the fallback for unavailable or lost WebGL contexts.
- Keep sound off on arrival. Start audio only after user interaction. Pause hidden-tab work and resume cleanly. Respect system reduced motion and the Route map toggle. Reduced motion should allow direct chapter changes without gliding, pulsing, or continuous rotation.
- Ensure text is real selectable HTML. Keep focus visible, trap focus in dialogs, restore it on close, and preserve Escape. Provide an accessible reading path for the content and a usable contact route if graphics fail.

### High-refresh performance

Use time-based `requestAnimationFrame` updates synchronized to the display. A 120 Hz screen gives roughly 8.33 ms per frame. Treat this as a target. Measure it on appropriate hardware before claiming sustained 120 fps. Check a 60 Hz device separately.

Reuse the pre-rendered trail texture, animate position and opacity, and avoid repeated layout reads, full-screen blur passes and per-frame object churn. Prioritize the hero, then load the needed planet resources. Cap the rendering resolution or reduce effects on constrained devices before sacrificing input responsiveness. Avoid loading both versions of every planet on initial paint.

The desktop mountain is an upscaled 3840 × 2160 WebP from a 1672 × 941 source. The smaller WebP is supplied for mobile. If native 4K detail is required, replace the source with a higher-resolution composition and recheck all six anchors at every crop.

## Contact and release decisions

The reference opens an email draft and supports copying a brief. It contains an unverified placeholder, `hello@geminiswe.com`. Prefer the existing repository’s verified contact destination and submission flow. Otherwise make the destination configurable and keep a clearly identified preview with copy support until an address is confirmed. Never show a sent confirmation for opening an email app. Keep ideas and personal details out of analytics and logs. Test with dummy data and do not send a real inquiry.

## Acceptance checks

| Check | Pass condition |
| --- | --- |
| Build and routes | Existing lint, type checks, tests and production build pass where configured. Existing links and non-homepage routes still work. No runtime asset depends on the reference server. |
| Desktop and mobile | Check 1920 × 1080, 1440 × 900, 768 × 1024, 390 × 844 and 360 × 667. No clipped headings, overlapping controls, detached markers or horizontal scrolling. Test landscape and rotate mid-journey. |
| Full journey | Scroll from base camp to Pluto and back. Test rapid direction changes, direct map jumps, the summit transition, the planet selector and the restart action. |
| Accessibility | Keyboard-only traversal, focus return, Escape, reduced motion, sound control and form labels work. No accidental chapter jumps when editing a field. |
| Graphics | Test with WebGL enabled and disabled. Check Saturn’s rings, Earth’s day/night edge and clean removal of all mountain markers. No blank scenes or browser errors. |
| Contact | Required fields, invalid email, draft review, copy, cancel, and existing contact handling work without sending real messages. |
| Performance | Inspect a performance trace during the climb and orbital transitions. Report browser, device, display refresh, actual measurements and any checks that were unavailable. |

**Return to the owner** with the local or preview URL, changed files, screenshots at desktop and phone sizes where possible, checks run, and decisions still needed before launch. Flag visual deviations and untested devices explicitly.
