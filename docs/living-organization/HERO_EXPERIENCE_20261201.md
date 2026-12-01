# Homepage first impression — 1 December 2026

The requested scope is the opening homepage experience only. The supplied Darkwoods screenshot establishes an immersive branching reference; Quantiviq retains its original Strata tree, ivory/plum palette, existing copy and route structure. No reference artwork or implementation is copied.

## Visitor experience

- The tree fills the full height of a wider desktop stage. Compact introductory copy and the selected-layer dock share the other column; the dock no longer takes height away from the tree.
- The original coordinate plane projects consistently into a broader desktop view and a portrait mobile view. Canvas lines, point sprites, responsive poster and native controls use the same normalized positions. Geometry is unchanged.
- Mobile starts with the compact headline and visible tree, followed by its interactive dock; the existing supporting introduction and business actions remain below it.
- Hover or keyboard focus previews a branch connection. Selecting any of seven native controls highlights its complete curved path, updates the explanatory dock and links to that layer's actual existing destination.
- “Send a signal” sends a visible 2.2-second root-to-branch light train and gives arrival feedback. Repeating the action replays it, including on an already-selected branch. A single initial signal demonstrates the interaction without cycling selected content.
- Fine-pointer movement shifts the whole tree plane by at most 8px horizontally and 6px vertically, including its labels; there is no independent branch sway. Touch scrolling is preserved.
- Pause freezes accumulated animation time, including a signal in flight. Reduced motion retains static connections and changes the action to “Show connection”; CSS and WebGL stop moving. Hidden/offscreen scenes suspend rendering and the existing 30fps drawing cap remains.

## Evidence

- `npm test`: 195 passing, zero failures. Typecheck and optimized production build passed; all 223 static pages were generated. Existing lint warnings remain.
- Real-browser EN and FA desktop and mobile checks confirm the new composition. At 360px, all seven EN targets remain 44px tall and inside the 345px document viewport; horizontal overflow is absent.
- All seven branch controls selected successfully and produced the correct `/system`, `/mind/flows`, `/proof`, `/work/free-best-router` or `/method` destination.
- A signal paused in flight produced identical canvas hashes across 30 animation frames (2879952548 / 2879952548). After resuming, its phase changed from `traveling` to `arrived`. WebGL error was 0.
- Reduced-motion emulation retained selection and static connection feedback; root rings reported `animation-name: none`.
- Independent read-only geometry audit compared every nonzero edge in all seven paths to emitted branches: zero unmatched edges. It also checked the VAO, uniform and buffer handling; the maximum 76 light points fit the 122-point buffer. The audit's CSS pause-cascade and stale-signal findings were repaired before release.
- A stale localhost development cache initially served old client modules. Disabling the browser cache for the temporary preview resolved it; optimized-build verification uses a fresh tab.

The dated `hero-experience-20261201` visualization folder retains screenshots, browser interaction evidence and release logs. Publication uses the existing SHA-pinned helper, configuration hash checks, retained previous build and task-owned temporary build swap.
