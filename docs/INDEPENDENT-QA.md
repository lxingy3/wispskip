# Independent AI playtest

**Final verdict — Ready for release within the scope of this review.** The two changes in `e9b3d44dfacbc681a991a0a2b1ed941fccf7bde2` passed targeted checks in Chromium with touch emulation at 390×844.

I reviewed Wispskip as a separate Codex AI agent with a fresh context. I had no role in building the game or fixing the defects. I read the [requirements](PRD.md), [plan](PLAN.md), implementation and tests, then ran my own checks on frozen local exports.

## Final revision

- Choosing **Main menu**, **Play this pond** or **Exit replay** removed the replay fragment and preserved the URL query. Reloading then opened the menu without replaying the film. Watching earned no progress.
- In Afterimage the **Show route** hint appeared after three misses. Undo hid it, and the demo returned me to the same three-shot position. A prepared echo took priority. Turning off Aim guide hid the hint. The trigger uses total shots and checks that a moon flower remains and no echo is ready.

## Candidate retest

All five baseline findings passed retesting on `d90dca5b711e0016c083b9724f44833aa34b8e4b`.

- `npm test` passed 30/30. `npm run coverage` reported 100% lines and 97.22% branches for gardens, pond and records. Browser checks were separate.
- The same lower-bank drag now let me take shot three. The invalid link opened a working game. Both exact contacts registered at time 1.
- My additional physics checks covered 5,000 varied shots per campaign pond and 21,624 full-power launches along the four corner arcs. I tested both tangent directions and offsets of ±0.1°. All retained their requested range and stayed inside the sampled bounds.
- Esc paused even during mouse hover. Hover previewed a shot without firing or overriding keyboard aim. Returning a drag to its origin, pressing Esc during a drag and cancelling a touch each left the count at zero. Mouse and emulated touch drags both cleared First Light.
- All 15 map buttons fit across the tested widths, including 568×320 and 640×360. The 375×350 header no longer overlapped. The one-shot replay stayed at “1 / 1” and ended with “1 shot”.

## Historical baseline findings

I recommended holding `6160e0f3920ecfccf3954b3b72cd1b0caf72954d` for the following issues.

| Severity | Reproduction and observed result | Suggested fix |
| --- | --- | --- |
| High | On First Light, play `[900,136]` then `[1800,196]` in angle tenths and pond units. Skimming the bottom bank sends Wisp past the corner to x = −36. The next tap throws `Invalid launch`. Undo recovers. Opening `#r1/1/0p003s1e005g00000k` throws before rendering starts. | Handle tangent shots and reject unplayable replays safely. |
| Medium | First Light `[[2700,75],[0,177]]` ends exactly 53 units from the first flower. It stays dark. Afterimage `[[0,238],[3385,550]]` misses an exact seal contact for the same reason. The computed time is `1.0000000000000002`. | Clamp normalized time to the turn and test both contacts. |
| Medium | Press Esc on a fresh pond in Chromium. Pause opens and immediately closes. P works. | Prevent the same key from dismissing the dialog. |
| Medium | The Ponds grid overflows horizontally by 97 CSS pixels at 568×320 and 28 at 640×360, clipping the last column. At 375×350 the Silent Bells counter overlaps the title and shot count. | Keep map stars small and reflow the narrow header. |
| Low | Replay a one-shot clear. The hint briefly reads “2 / 1” and the result says “1 shots”. | Cap the counter and use the singular. |

## Baseline checks and play feel

- With Node 24.14.1, `node --test` passed 25/25, including supplied solutions for 15 ponds and 48 daily variants. `npm run coverage` reported 100% lines and 98.21% branches across gardens, pond and records only.
- I served the snapshot with `node tools/serve.mjs` and used Playwright 1.62.1 with headless Chromium 149. Mouse, keyboard and emulated touch each cleared First Light. I reproduced the corner escape with a click and drag at 1672×941. P held a moving shot for 1.7 seconds. Resume finished it.
- Denied storage still allowed a win. Denied clipboard access exposed a selectable link. In a fresh browser context that replay awarded no progress. Daily’s demo returned me to zero shots.

The first line of flowers makes aiming easy to learn. Afterimage was the payoff. A tap through the crescent lit the gold flower, then I could aim at blue and watch the echo unlock it. The changing hint made that two-shot solution readable. I would surface Show route near the first moon puzzle for players who miss the timing.

This was an automated local review. Physical phones, other browser engines, audio quality, public hosting and human difficulty ratings remain untested here.
