[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/ayonclaw/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard)
[![reward](https://make.fun/badge/turkey-run-game-01/ayonclaw/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01)

# One Bird Left

A Thanksgiving escape game for the browser. You are the last turkey on the farm: the farmer has
the oven lit and the carving knife sharp, and the treeline is 1,100 metres away.

[![make.fun entry](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/c/turkey-run-game-01)
[![make.fun rank](https://make.fun/badge/turkey-run-game-01/ayonclaw/turkey-run-game-01/rank.svg)](https://make.fun/c/turkey-run-game-01)
[![make.fun reward](https://make.fun/badge/turkey-run-game-01/ayonclaw/turkey-run-game-01/reward.svg)](https://make.fun/c/turkey-run-game-01)

## Play

Open `game/index.html` from any static server (or `node serve.ts`), or serve the folder:

    python3 -m http.server 8141

Then visit http://localhost:8141/game/index.html. No network requests; everything the game draws
and plays is code in `game/`.

- **Space / Up** — jump fences, hay bales, pitchforks and the lidded roasting pan
- **Shift** — dash: a short burst that shrugs off one hit and buys ground from the farmer
- **Mouse click / K** — flap: a wing burst and a short glide, for the long jumps

Three feathers. Every hit costs one and lets the farmer close in; lose all three, or let him reach
you, and dinner is served. Reach 1,100 m and you are a free bird.

## Stages

The farmyard, the orchard lane, and the kitchen, each faster and denser than the last. The farmer
chases throughout, lunging harder as the run goes on.

## Layout

    game/index.html       page shell and canvas
    game/src/main.js      boot, loop, collisions, shot poses
    game/src/runner.js    turkey state and physics
    game/src/farmer.js    the pursuer and his lunges
    game/src/hazards.js   oven, knives, pitchfork, fence, hay, farmhands
    game/src/level.js     scrolling ground, parallax, stage palettes, spawn tables
    game/src/draw.js      all flat vector art
    game/src/hud.js       score, distance, feathers, cooldowns, warning
    game/src/input.js     keyboard and mouse
    game/src/audio.js     WebAudio sound effects
    game/src/screens.js   title and end screens
    main.ts               stages game/ and screenshots/ and writes dossier.json

Screenshots in `screenshots/` are real renders taken from `?shot=title|run|danger|end`.

## License

MIT — see `LICENSE`.
