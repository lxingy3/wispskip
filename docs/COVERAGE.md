# Code coverage

Measured against the [game source](https://github.com/lxingy3/wispskip/tree/e9b3d44/src) on December 22, 2026 (US Eastern time). See [test results](TEST-RESULTS.md) for the passing cases and tested scenarios.

## Node logic suite

**100% lines · 97.22% branches · 100% functions** across the three imported logic modules. This suite measures pond geometry, levels, progress and replay rules. Browser-only modules and test files are outside this figure.

Run `npm run coverage` with Node.js 24.14.1 from the repository root. Raw output from Node's built-in coverage reporter follows.

```text
ℹ start of coverage report
ℹ ------------------------------------------------------------
ℹ file        | line % | branch % | funcs % | uncovered lines
ℹ ------------------------------------------------------------
ℹ src         |        |          |         |
ℹ  gardens.js | 100.00 |   100.00 |  100.00 |
ℹ  pond.js    | 100.00 |    96.94 |  100.00 |
ℹ  records.js | 100.00 |    97.14 |  100.00 |
ℹ ------------------------------------------------------------
ℹ all files   | 100.00 |    97.22 |  100.00 |
ℹ ------------------------------------------------------------
ℹ end of coverage report
```

## Browser playthrough

The separate desktop Chromium run reached **92.95%** of the source character offsets in the seven game modules. These are V8 execution ranges, a different metric from Node line or branch coverage. The table does not combine the two runs.

| Module | Covered offsets | Total offsets | Share |
| --- | ---: | ---: | ---: |
| [gardens.js](../src/gardens.js) | 3254 | 3296 | 98.73% |
| [icons.js](../src/icons.js) | 2014 | 2014 | 100.00% |
| [main.js](../src/main.js) | 16068 | 17444 | 92.11% |
| [pond.js](../src/pond.js) | 5700 | 6119 | 93.15% |
| [records.js](../src/records.js) | 2499 | 3572 | 69.96% |
| [sound.js](../src/sound.js) | 1970 | 2013 | 97.86% |
| [water.js](../src/water.js) | 8098 | 8151 | 99.35% |
| **Overall** | **39603** | **42609** | **92.95%** |

Playwright collected V8 function and block ranges on the main desktop page from before navigation through the viewport checks. Each source offset counted once. Smaller nested ranges overrode larger ranges. A positive execution count marked an offset covered. The fresh mobile context and the subsequent bad-link reload are excluded from this measurement. HTML, CSS, images and sound quality are outside JavaScript coverage.
