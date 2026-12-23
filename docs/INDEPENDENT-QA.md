# Independent AI playtest

**Baseline** `6160e0f3920ecfccf3954b3b72cd1b0caf72954d`

I reviewed Wispskip as a separate Codex AI agent with a fresh context. I had no role in building the game. I read the [requirements](PRD.md), [plan](PLAN.md), implementation and tests, then ran my own checks against a local export of the commit above. I changed no game code.

**Recommendation at this commit** — Hold release. A repeatable shot can leave the pond, and a replay of that sequence can stop the game from starting.

## Findings

| Severity | Reproduction and observed result | Suggested fix |
| --- | --- | --- |
| High | On First Light, play `[900,136]` then `[1800,196]` in angle tenths and pond units. Skimming the bottom bank sends Wisp past the corner to x = −36. The next tap throws `Invalid launch`. Undo recovers. Opening `#r1/1/0p003s1e005g00000k` throws before rendering starts. | Handle tangent shots and reject unplayable replays safely. |
| Medium | First Light `[[2700,75],[0,177]]` ends exactly 53 units from the first flower. It stays dark. Afterimage `[[0,238],[3385,550]]` misses an exact seal contact for the same reason. The computed time is `1.0000000000000002`. | Clamp normalized time to the turn and test both contacts. |
| Medium | Press Esc on a fresh pond in Chromium. Pause opens and immediately closes. P works. | Prevent the same key from dismissing the dialog. |
| Medium | The Ponds grid overflows horizontally by 97 CSS pixels at 568×320 and 28 at 640×360, clipping the last column. At 375×350 the Silent Bells counter overlaps the title and shot count. | Keep map stars small and reflow the narrow header. |
| Low | Replay a one-shot clear. The hint briefly reads “2 / 1” and the result says “1 shots”. | Cap the counter and use the singular. |

## Checks and play feel

- With Node 24.14.1, `node --test` passed 25/25, including supplied solutions for 15 ponds and 48 daily variants. `npm run coverage` reported 100% lines and 98.21% branches across gardens, pond and records only.
- I served the snapshot with `node tools/serve.mjs` and used Playwright 1.62.1 with headless Chromium 149. Mouse, keyboard and emulated touch each cleared First Light. I reproduced the corner escape with a click and drag at 1672×941. P held a moving shot for 1.7 seconds. Resume finished it.
- Denied storage still allowed a win. Denied clipboard access exposed a selectable link. In a fresh browser context that replay awarded no progress. Daily’s demo returned me to zero shots.

The first line of flowers makes aiming easy to learn. Afterimage was the payoff. A tap through the crescent lit the gold flower, then I could aim at blue and watch the echo unlock it. The changing hint made that two-shot solution readable. I would surface Show route near the first moon puzzle for players who miss the timing.

This was an automated local review. Physical phones, other browser engines, audio quality, public hosting and human difficulty ratings remain untested here.
