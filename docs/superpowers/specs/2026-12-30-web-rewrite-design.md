# Battleship AI: web and desktop rewrite

Approved 2026-12-30.

## Intent

Turn a finished university AI project (Python, Tkinter) into a portfolio piece
that anyone can open in a browser, install, or download for Windows, and play
without a connection.

## Goals

- One TypeScript/React codebase for the website, the installable web app and
  the Windows app.
- Keep the two AIs that made the original interesting, and show how they think.
- Deploy to Cloudflare Pages on every merge, behind required checks.
- A README with mockups made from the real game.

## Non-goals

- Online multiplayer, accounts, a server, or global high scores.
- Training the genetic AI in the browser. The evolved strategy ships as data.
- Rewriting git history, or changing the upstream repository.

## Anti-goals

- An AI that sees the player's fleet. It gets shot results only.
- Weakening an AI during the port without noticing.
- Claiming sole authorship, or licensing teammates' work without their consent.

## Approaches

1. **TypeScript rewrite, one codebase for all targets (chosen).** Fast to load,
   small, testable, and the same tooling as LocalSync. Costs a port of the AIs.
2. **Python in the browser through Pyodide.** Keeps the AI code, but downloads
   several megabytes before the first move, and Tkinter still has to go.
3. **Keep the Python desktop game and add a separate website.** Two games to
   maintain, with two sets of bugs.

Offline: an installable web app plus a Windows installer on GitHub Releases
(chosen), over the installable web app alone.

## Behaviour

- **Rules:** 10x10 grid; Carrier 5, Battleship 4, Cruiser 3, Submarine 3,
  Destroyer 2. Ships may touch but not overlap. One shot per turn, player first.
  The first side to sink the whole enemy fleet wins.
- **Placement:** drag, tap or keyboard; rotate; random fleet; reset.
- **Opponents:** Probability and Genetic (evolved strategy as data).
- **Heatmap:** optional overlay of the AI's own targeting scores on the
  player's board.
- **AI vs AI:** both AIs play each other, with speed control and pause.
- **High scores:** the ten fastest wins, stored on the device.
- **Look:** dark sonar room, newly drawn vector ships, phone and desktop
  layouts, keyboard playable, reduced motion respected.

## AI baseline

Measured on the Python version with random fleets, shots to sink all five ships:

| AI | Games | Mean | Worst |
| --- | --- | --- | --- |
| Probability | 1125 | 48.8 | 100 |
| Genetic, strategy 1 | 520 | 46.3 | 68 |
| Genetic, strategy 4 (used by the game) | 541 | 47.9 | 70 |

Each port must have a mean no worse than its row. Probability's targeting is
fixed: the old one searched its candidate list from the wrong end, and forgot
hits on a second ship after sinking the first.

## Delivery

- **CI** on pull requests and `master`: lint, types, unit tests, build, and
  browser tests in Chromium and Firefox.
- **Deploy** to Cloudflare Pages from `master` after CI passes. Skipped with a
  warning while the repository secrets are missing.
- **Release** on a version tag: build the Windows installer and attach it to a
  GitHub Release. The installer is unsigned, and the README says so.
- **Branch protection** on `master`, as on LocalSync: pull requests only,
  required checks, no force pushes, no deletion.

## Left to the builder

Component structure, exact colours and type, animation, sound, and the desktop
wrapper.
