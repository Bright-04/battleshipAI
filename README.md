<div align="center">

<img src="public/favicon.svg" width="88" alt="">

# Battleship AI

**Battleship against two AIs you can watch think.**

One counts every place your ships could still be. The other plays by instincts<br>
that a genetic algorithm evolved. Neither can see your fleet.

[![Play now](https://img.shields.io/badge/Play_now-battleship--ai.pages.dev-1f7a66?style=for-the-badge)](https://battleship-ai.pages.dev)
[![Download for Windows](https://img.shields.io/badge/Download-Windows-24505c?style=for-the-badge)](https://github.com/Bright-04/battleshipAI/releases/latest)

[![CI](https://github.com/Bright-04/battleshipAI/actions/workflows/ci.yml/badge.svg?branch=master)](https://github.com/Bright-04/battleshipAI/actions/workflows/ci.yml)
![TypeScript](https://img.shields.io/badge/TypeScript-3178c6?logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React_19-20232a?logo=react&logoColor=61dafb)
![Tauri](https://img.shields.io/badge/Tauri_2-24c8d8?logo=tauri&logoColor=white)
![Cloudflare](https://img.shields.io/badge/Cloudflare_Pages-f38020?logo=cloudflare&logoColor=white)

<img src="docs/images/hero.png" width="880" alt="A battle on a laptop and a phone. The player's waters glow where the AI wants to fire next.">

</div>

## Play

| | |
|---|---|
| **In the browser** | Open [battleship-ai.pages.dev](https://battleship-ai.pages.dev). After one visit it also works offline. |
| **As an app** | Choose **Install** in the game or in the browser's menu. On iPhone and iPad: Share, then Add to Home Screen. |
| **On Windows** | Run the installer from the [latest release](https://github.com/Bright-04/battleshipAI/releases/latest). It is not signed, so Windows may ask you to confirm: **More info**, then **Run anyway**. |

Place five ships, then take turns firing. The first to sink the whole enemy fleet wins.

- **See the AI's view.** Your waters glow where it wants to fire next.
- **AI vs AI.** Put the two against each other, at three speeds.
- **Pick up where you left off.** A battle survives a reload or a closed tab.
- **Your way.** Mouse, touch or keyboard only, from a small phone to a wide screen.
- **Private.** No account and no tracking. Scores stay on your device.

<div align="center">
<img src="docs/images/phones.png" width="820" alt="Three phones: choosing an opponent, placing the fleet, and a battle">
</div>

## The two AIs

Both get the same information a person would: which shots missed, which hit, and which ships sank. From that they score every free square and fire at the best one.

**Probability** goes through every position the remaining ships could still have and counts how many cover each square. After a hit it only considers positions through that hit, and prefers those that explain several hits at once.

**Genetic** adds up a few instincts: finish what was hit, prefer a checkerboard, go where ships fit, watch the edges. How much each one counts was not chosen by hand. A genetic algorithm bred 1,000 strategies over 100 generations, and the winner ships with the game. One shot in ten is random.

| Shots to sink a fleet | Mean | Worst |
|---|---|---|
| Probability | **44.8** | 71 |
| Genetic | **47.2** | 73 |

Measured over 3,000 random fleets each with `npm run strength -- probability 3000`. The rewrite made Probability about four shots better than the original, whose mean was 48.8 and whose worst game took all 100. It used to lose track of a second ship it had hit by chance.

<div align="center">
<img src="docs/images/watch.png" width="820" alt="AI vs AI: Probability and Genetic search each other's waters, with both of their views shown">
</div>

## Under the hood

```
src/game      the rules, as pure functions
src/ai        what an AI knows, and how it scores each square
src/app       state, saved battles, sound, installing
src/screens   start, placing ships, battle, AI vs AI
src/ui        board, ships, dialogs
src-tauri     the Windows app around the same build
```

- **The AI cannot cheat.** It receives a `Knowledge` object built from shot results, never the fleet, so a peek would not compile.
- **An AI keeps no memory.** It works out its target from the board each time, which is why a saved battle resumes exactly.
- **Nothing to download later.** Ships are vector drawings, sounds are synthesised, and fonts are bundled.

## Development

Needs Node 24.

```bash
npm ci
npm run dev        # http://localhost:5173
npm test           # rules, AIs and their strength
npm run test:e2e   # Chromium and Firefox; first run: npx playwright install chromium firefox
npm run images     # redraw the mockups on this page from the real game
```

`master` only takes pull requests that pass linting, types, unit tests and browser tests, including accessibility and offline play. Every merge deploys to Cloudflare Pages, and a `v*` tag builds the Windows installer and publishes a release. `npm run tauri -- build` makes the installer locally and needs [Rust](https://rustup.rs).

## Credits

Battleship AI began in 2024 as a Python project for an Artificial Intelligence class, by Dang Huu Loc, Nguyen Nhat Quang and Nguyen Quang Sang. This repository is a fork of [HLoc26/battleshipAI](https://github.com/HLoc26/battleshipAI), and the Python version is kept under the tag [`python-v1`](https://github.com/Bright-04/battleshipAI/tree/python-v1).

Fonts: [Barlow](https://github.com/jpt/barlow) and [Saira Stencil One](https://github.com/Omnibus-Type/Saira) (OFL-1.1). Icons: [Lucide](https://lucide.dev) (ISC).
