# AFTERLINE GP

[![make.fun racing bounty](https://make.fun/badge/best-racing-game-20261202-2000.svg)](https://make.fun/bounty/best-racing-game-20261202-2000)
[![Rank](https://make.fun/badge/best-racing-game-20261202-2000/medovvka/afterline-gp/rank.svg)](https://make.fun/bounty/best-racing-game-20261202-2000)
[![Reward](https://make.fun/badge/best-racing-game-20261202-2000/medovvka/afterline-gp/reward.svg)](https://make.fun/bounty/best-racing-game-20261202-2000)

Leave a line. Race it.

A complete offline circuit racer: three circuits, three handling profiles, eight physical racers and three validated laps. Controlled drifts lay pending amber rubber. A valid player lap cures it, giving every car the same 1.20 lateral-grip multiplier on that patch from the next lap onward. It adds no engine power and never stacks. Early braking and short drifts beat holding the handbrake down.

**Build under test; not submitted.** Embedded Chromium gameplay is verified. Native installed Chrome compatibility and the later comparison/polish/submission gates remain open.

## Play locally

No install or build step. Serve this directory with any static HTTP server, for example:

```sh
python -m http.server 8094 --bind 127.0.0.1
```

Open `http://127.0.0.1:8094/game/`. The game uses only local files and procedural Canvas/Web Audio; it makes no external request. The README badges are external images on GitHub, not game assets.

| Control | Action |
| --- | --- |
| WASD / arrows | Accelerate, brake, steer |
| Space | Handbrake drift; release to catch the slide |
| P / Escape | Pause / resume |
| R | Recover to last validated checkpoint, +3 seconds |
| Tab / Enter / mouse | Menu selections and buttons |

Loss of window focus pauses the race. Pause offers restart and circuit/car selection. Results use actual finish times; rivals continue driving to their own finish. Any driver still unfinished after the closing window is shown with real lap progress, never an invented time.

## Checks and packaging

Node.js 22.18 or newer; standard library only:

```sh
node tests/simulation.mjs
node tests/race.mjs
node tests/grip.mjs
```

The grip suite uses the game's own simulation, paired identical control inputs through a real corner, actual trajectory/slip/error measurements, and negative surface/farming/lap cases. Race checks run all eight cars to a validated finish on every circuit and check field spread.

`main.ts` copies the static game and original browser captures, then uses the unchanged official `vendor/makefun-game.ts` to build the dossier. Set `MAKEFUN_OUTPUT_DIR` to an empty output directory, then run:

```sh
node main.ts
```

In the competition sandbox the default is `/output`. Screenshots are pre-captured inputs; packaging runs no browser and needs no network. All original source is authored for this entry. The mandatory make.fun dossier library is the only third-party code. Art and sounds are procedural and self-authored. MIT licensed; see [LICENSE](LICENSE).

Simulation, browser recordings, transcript archives and check reports live outside this source repository. They are build evidence, not fabricated game states or packaged gameplay dependencies.
