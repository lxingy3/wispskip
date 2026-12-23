# Development plan

The game is a static site. Use ES modules, an accessible HTML shell, a 2D playfield and Web Audio. Ship the same source we test. Use Node's built-in test runner so local logic checks have no package installation step.

## Milestones

1. Define the goals and the visual grammar. Prepare original environment, character, target and wordmark assets, and record third-party font terms.
2. Build a pure motion model. Solve swept collisions against rounded banks and circular bumpers. Sample paths by time and intersect pickup intervals with echo openings. Test bank shots, corner cases and the switch timing before authoring levels.
3. Lay out a progression and supply executable example solutions. Add a deterministic daily layout, medal scoring, undo, safe progress storage and compact replays. Reject malformed links.
4. Connect touch and keyboard aiming. Draw splash rings, the dotted preview, the last route and a moving echo. Add a musical response to banks, blooms and clear events. Include pause, replay, level choice and reduced motion.
5. Exercise pointer and keyboard flows on desktop and mobile-sized screens. Run automated tests with coverage. Have another AI agent review the implemented game independently. Reproduce its findings, fix faults and document remaining limitations.
6. Publish the tested static game, check the public URL and verify the evidence links.

## Design grammar

A moonlit river, a white spirit with a scarlet scarf and a cyan echo identify the game before any instructions appear. The widescreen menu puts a two-line brush wordmark above a golden **Play** button on the left, with **Ponds** and **Daily** below. Audio and settings sit at the upper right. The portrait menu moves controls beneath the spirit.

During play the garden fills the screen. Preserve the pool's proportions when rotating it. Keep text upright. Warm gold marks ordinary flowers, ice blue marks closed bubbles, and a crescent identifies an echo switch. Use gentle glow, not a full-screen flash. Main colors are ink #03182b, cream #fff1c2, mint #7effde and gold #ffce37. Use a rounded display face in the menu and a sturdy storybook serif for the shot counter and pond names.
