# Wispskip

**[Play in your browser](https://lxingy3.github.io/wispskip/)** · [Watch a two-shot solution](https://lxingy3.github.io/wispskip/#r1/3/0000ms1x606g) · [Watch the finale](https://lxingy3.github.io/wispskip/#r1/15/1r419s1wz11c0kl0n41du1ay)

Your last shot becomes your partner. Skip a little spirit across a moonlit pond and light every lotus in as few shots as you can. On the next turn a blue echo replays your previous shot alongside you. Only the echo can open a moon seal.

[![Wisp and the blue echo over a moonlit pond](art/cover.webp)](https://lxingy3.github.io/wispskip/)

## Try the trick

In **First Light**, tap just past the last gold flower to catch all three in one go. In **Afterimage** (pond 03), send Wisp through the crescent and land just beyond the gold flower. Now aim at blue. As Wisp sets off, the echo will cross the crescent and open the flower in time for you to reach it.

Later ponds ask the echo to visit two crescents in the same shot. A white line predicts your own path. The cyan line shows the route your echo will repeat. Watch the rings around the flowers to see which ones your next shot can collect.

| Action | How to play |
| --- | --- |
| Aim and launch | Tap a landing spot or click it. For a bank shot, pull back anywhere on the water and release. Pull farther for power. Return to where you started to cancel. |
| Play with keys | Left and right turn. Up and down change power. Hold Shift for smaller adjustments. Space fires. |
| Take another shot | Undo with Z, restart with R, or use the buttons above the water. Undo also restores the previous echo. |
| Take a break | P pauses. Esc cancels a drag or keyboard aim, or pauses when you are free to shoot. |
| See a solution | Pause and choose **Show route**. Exit the demo to resume your own attempt. Watching a replay awards no stars. |
| Share | After a clear, choose **Share replay**. The link carries a pond identifier and a short sequence of shots. |

Play all 15 ponds in any order. Par or better earns three stars. One over earns two. Every clear earns at least one. **Daily** rotates through 48 reflected layouts on a UTC clock. Open **Settings** for the aiming guide, reduced motion and sound.

## Build and run

The checked-in HTML, styles, modules and assets are the playable build. There is no install, bundler, cloud service, account or API key. Use Node.js 22.14 or newer to start the included local server from the repository root.

```sh
npm start
```

Visit [http://127.0.0.1:4173/](http://127.0.0.1:4173/). To deploy elsewhere, serve the project root over HTTP or HTTPS, keeping `index.html`, `src/` and `art/` together. Opening the HTML through a file URL can block JavaScript modules.

```sh
npm test
npm run coverage
```

## Development and verification

OpenAI Codex wrote all production code and tests. A second Codex agent, in a fresh context, independently reviewed frozen copies of the playable game, reproduced defects and retested fixes. The primary agent wrote those fixes. See the [commit history](https://github.com/lxingy3/wispskip/commits/main/), [development record](docs/DEVELOPMENT.md) and [art and font credits](art/README.md).

| Evidence | Where to look |
| --- | --- |
| Design and scope | [Product requirements](docs/PRD.md) · [Development plan](docs/PLAN.md) |
| Implementation | [Physics](src/pond.js) · [Levels](src/gardens.js) · [Replays](src/records.js) · [Game loop](src/main.js) · [Renderer](src/water.js) · [Sound](src/sound.js) |
| Testing | [Automated tests](test/) · [Test results](docs/TEST-RESULTS.md) · [Coverage](docs/COVERAGE.md) |
| Second agent | [Independent QA findings and retests](docs/INDEPENDENT-QA.md) |

## Known limitations

- Designed for a current browser with Canvas 2D, ES modules, Pointer Events and native dialogs. The game is visual. Audio is optional and only starts after interaction.
- Best scores and preferences stay in this browser. If storage is blocked they last for the current session. Reloading loses an unfinished shot or round.
- The daily rotation repeats every 48 days. Replay sharing supports up to 120 shots per clear. Clipboard permissions can require manual copying.
- Collision response includes a slight inward deflection on grazing corner contacts. Par is a tested target. A shorter solution may exist.
- Browser automation covered Chromium and emulated touch. Physical devices, other browser engines and the difficulty curve for human players have not been comprehensively tested.

## Credits

Original concept, artwork direction and game created for the PWR Global Build Challenge. Images were created with OpenAI ImageGen. Fredoka is bundled under the [SIL Open Font License](art/OFL.txt). All other rights reserved.
