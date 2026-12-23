# Automated test results

**30 passed · 0 failed · 0 skipped.** All game source at [e9b3d44](https://github.com/lxingy3/wispskip/commit/e9b3d44) was exercised locally on December 22, 2026 (US Eastern time). The [independent review](INDEPENDENT-QA.md) records additional probes by a separate agent.

## Reproduce the logic suite

Use Node.js 24.14.1 for matching output. From the repository root, run `npm test` for the [tests](../test/) or `npm run coverage` for the same suite with [coverage](COVERAGE.md). No packages are required.

Each level test replays concrete shots and checks completion, legal landing positions and par. The daily test plays all 48 variants. Passing a route proves that the level is solvable within its target. It does not establish the shortest possible solution.

### Captured Node test output

```text
> wispskip@1.0.0 coverage
> node --experimental-test-coverage --test-coverage-include=src/*.js --test test/*.test.js

✔ playable at par or better · First Light (4.4928ms)
✔ playable at par or better · Bank Shot (0.8793ms)
✔ playable at par or better · Afterimage (0.3802ms)
✔ playable at par or better · Twin Ripples (1.199ms)
✔ playable at par or better · Paper Lanterns (0.2254ms)
✔ playable at par or better · Soft Landing (0.8322ms)
✔ playable at par or better · Driftwood (0.2473ms)
✔ playable at par or better · Mirror Pond (0.2411ms)
✔ playable at par or better · The Narrows (0.2273ms)
✔ playable at par or better · Long Shadow (0.3329ms)
✔ playable at par or better · Lantern Rain (0.2254ms)
✔ playable at par or better · Crescent Bay (1.1811ms)
✔ playable at par or better · Moon Weave (0.452ms)
✔ playable at par or better · Silent Bells (3.3266ms)
✔ playable at par or better · Daybreak (1.6133ms)
✔ all 48 daily remixes preserve their route under reflection (15.5742ms)
✔ invalid, oversized, truncated and nonwinning films never play (0.3221ms)
✔ undo restores the exact prior echo and flower state (0.3854ms)
✔ progress keeps best rounds, survives corrupt and blocked storage, finds next pond (1.0226ms)
✔ a bank preserves the remaining range and reverses the incident axis (1.9946ms)
✔ a round stone reflects a head-on shot and a diagonal one (0.6762ms)
✔ over 1000 consecutive shots remain in bounds, including corners (31.4944ms)
✔ a fast crossing counts even between frames, including at the unlock instant (0.4107ms)
✔ only the echo can release a moon lotus, and only on its own turn (0.6165ms)
✔ command quantization and medal boundaries (1.1496ms)
✔ a flower at the final instant of the shot still counts (3.082ms)
✔ a last-instant echo wakes a flower occupied at the end (0.5719ms)
✔ a shot along the lower bank can be followed by another shot (0.7066ms)
✔ an incomplete linked route along the rim is ignored (0.7285ms)
✔ corner grazes from all four banks stay playable and preserve power (7.0194ms)
ℹ tests 30
ℹ suites 0
ℹ pass 30
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 354.0344
```

## Browser regression run

Passes from a separate automated playthrough using Playwright 1.62.1 and Chromium 149.0.7827.55 against the static local game. The runner used public controls and checked the resulting screens. This section records the browser run separately from the dependency-free Node suite.

- **Pass** — Menu, mute, settings, guide and return work.
- **Pass** — One shot wins, Esc pauses the shot, settings returns to pause and the win copies a valid local replay.
- **Pass** — Replay, watch again, exit and try again work. Keyboard aim, launch, undo, reset, pause and demo restore work.
- **Pass** — Shared replay in a fresh mobile context awards zero stars. A tap wins, reload and Play advance to Bank Shot.
- **Pass** — Regression. Tap to the lower bank, drag horizontally, fire a third shot, undo and restart.
- **Pass** — Afterimage clears in two manual shots after rotating between portrait and landscape.
- **Pass** — Returning a drag to its origin cancels. Daily demo exit restores the untouched pond.
- **Pass** — Checked the map width and Silent Bells counters in 12 viewports.
- **Pass** — An incomplete replay leaves a working main menu with progress intact.

The map and counter checks used 245×531, 320×568, 375×350, 390×844, 568×320, 640×360, 768×1024, 844×390, 1024×768, 1280×720, 1440×900, 1672×941 CSS pixels. The narrowest layout shows the pond number in place of its full name. The test checked that the map had no horizontal overflow and that header groups stayed inside the viewport without overlapping.

The run captured no page errors, console warnings or errors, failed HTTP statuses or off-site responses. The mobile test used emulation. It checked game behavior and did not measure audio fidelity or subjective difficulty.
