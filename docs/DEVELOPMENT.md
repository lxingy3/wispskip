# Building Wispskip

The challenge for the player is to make two shots cooperate. Aiming directly at a blue flower is easy. Getting there just after an echo has opened it takes planning.

## Who did what

- **Development agent** — OpenAI Codex. The primary agent designed the game, produced every line of production code, directed the images, created the levels, wrote tests and documentation, played the game in a browser, and fixed defects.
- **Independent QA agent** — A separate OpenAI Codex agent with a fresh context. It read the implemented project, ran the tests and wrote its own probes against frozen revisions. It reported findings, repeated the failing sequences and wrote [the review](INDEPENDENT-QA.md). It had no implementation role.
- **Creative tools** — OpenAI ImageGen produced the original wordmark, cover, water garden and sprite atlas. The production game loads these files locally. Web Audio synthesizes every note. [Credits and font terms](../art/README.md) cover the supplied media.
- The entrant selected the competition and authorized AI development, review and publication. No human supplied production source code. The Git account identifies the entrant publishing the work.

## What changed

| Revision | Decision and evidence |
| --- | --- |
| [5117ef7](https://github.com/lxingy3/wispskip/commit/5117ef7) | Wrote the requirements and development plan around a two-turn puzzle that fits on a phone. |
| [a311269](https://github.com/lxingy3/wispskip/commit/a311269) | Prepared the illustrations, transparent sprites and locally served font. |
| [260e145](https://github.com/lxingy3/wispskip/commit/260e145) | Computed wall and stone impacts analytically. Evaluated the full interval when a flower is reachable. |
| [813b0f5](https://github.com/lxingy3/wispskip/commit/813b0f5) | Added 15 layouts, stored working shot sequences and tested every daily reflection. |
| [6160e0f](https://github.com/lxingy3/wispskip/commit/6160e0f) | Connected pointer and keyboard input, animated the pond, added audio and built the replay player. This was the independent review baseline. |
| [7fc1915](https://github.com/lxingy3/wispskip/commit/7fc1915) | Reproduced boundary escapes and missed final-frame pickups with five failing tests. Fixed the geometry and time conversion and handled invalid replays. |
| [d90dca5](https://github.com/lxingy3/wispskip/commit/d90dca5) | Added desktop hover previews and fixed pause, counters and small-screen layout. The independent agent repeated its original cases. |
| [e9b3d44](https://github.com/lxingy3/wispskip/commit/e9b3d44) | Cleared the URL fragment when leaving a shared replay so that reloading starts normally. Added a route hint after repeated attempts. |

## What makes the duet work

Each move stores an angle in tenths of a degree and an integer distance. The predictor, live shot, undo history and replay player use the same path calculation. Both spirits take one beat to finish even when their routes have different lengths. A short throw can delay arrival at a nearby flower long enough for a longer echo to cross a crescent.

A blue flower has a time window. The last crescent hit by the echo determines when the window opens. The new shot must be within reach at or after that instant. Collision checks examine whole segments, so a slow frame cannot skip over the flower. This also lets a player arrive a fraction early and still succeed if the spirit is inside the flower when it opens.

Shared solutions live in the URL fragment. A receiver simulates each command before playback and rejects incomplete or invalid rounds. A watched run never writes a best score.
