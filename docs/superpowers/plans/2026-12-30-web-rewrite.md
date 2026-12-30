# Web and desktop rewrite: implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Battleship against two AIs, from one codebase, as a website, an installable offline app and a Windows app.

**Architecture:** `src/game` holds pure rules and `src/ai` holds pure targeting functions that see shot results only. `src/app` adds React state, storage and sound; `src/screens` and `src/ui` draw it. The static build goes to Cloudflare Pages, and Tauri wraps the same build for Windows.

**Tech Stack:** TypeScript ~6.0, React 19, Vite 8, Vitest 5, Playwright, axe, Biome 2.6, vite-plugin-pwa 2, Tauri 2, Wrangler 4, Node 24.

**Spec:** `docs/superpowers/specs/2026-12-30-web-rewrite-design.md`

## Global Constraints

- 10x10 grid; Carrier 5, Battleship 4, Cruiser 3, Submarine 3, Destroyer 2; ships may touch, not overlap; one shot per turn; player first.
- An AI receives `Knowledge`, never a `Fleet`.
- No network use at run time: fonts, icons and sounds ship with the app.
- Every action works by pointer and keyboard; colour never carries meaning alone; `prefers-reduced-motion` is respected; text contrast is at least 4.5:1.
- No horizontal scroll from 360 px up.
- Site name `battleship-ai`, address `https://battleship-ai.pages.dev`.
- No LICENSE file. The README credits the original team.

## Visual system

Colours: abyss `#07161c`, hull `#0e242c`, line `#24505c`, foam `#dcefeb`, mist `#93b4b4`, phosphor `#7fe0c3` (actions, your turn), flare `#ff8052` (hits), brass `#e8bd62` (heat and records).
Type: Barlow for text, Barlow Condensed for labels and numbers, Saira Stencil One for the wordmark only, after the original's Stencil titles.
Signature: the sonar sweep on the board the AI is searching, with its targeting scores glowing underneath.

## Review Focus

- Reloading, or the phone closing the tab, in mid-battle: the battle resumes.
- Corrupt or blocked browser storage: the game starts with defaults.
- Firing twice on a cell, or during the AI's turn: ignored, no turn lost.
- Opening the site without a connection after one visit: it loads and plays.
- Dropping a ship off the board or on another ship: it returns to where it was.

---

### Task 1: Rules

**Files:** Create tooling (`package.json`, `tsconfig*.json`, `vite.config.ts`, `biome.json`, `.nvmrc`, `.editorconfig`, `.gitattributes`, `index.html`), `src/game/{types,fleet,battle,random}.ts`. Test: `test/{fleet,battle}.test.ts`.

**Produces:**
- `type Cell = number` (row * 10 + column); `type ShipId`; `SHIPS: readonly { id: ShipId; name: string; length: number }[]`
- `type Placement = { ship: ShipId; start: Cell; vertical: boolean }`; `type Fleet = readonly Placement[]`
- `cellsOf(p: Placement): Cell[] | null` (null when off the board); `canPlace(fleet: Fleet, p: Placement): boolean` (ignores the same ship); `randomFleet(random: Random): Fleet`; `isComplete(fleet: Fleet): boolean`
- `type Random = () => number`; `seeded(seed: number): Random`
- `type Side = { fleet: Fleet; shots: readonly Cell[] }`; `type Battle = { sides: readonly [Side, Side]; turn: 0 | 1; winner: 0 | 1 | null }`
- `startBattle(a: Fleet, b: Fleet): Battle`; `fire(battle: Battle, cell: Cell): Battle`; `sunkShips(side: Side): Placement[]`; `shipAt(fleet: Fleet, cell: Cell): Placement | undefined`

- [ ] Tests: a carrier at column 6 is off the board and does not wrap; overlap refused, touching allowed; 500 random fleets are complete and legal; firing changes the turn; firing on a used cell, off the board, or after the end returns the same object; the last hit sets `winner`.
- [ ] Implement, run `npm test`, commit.

### Task 2: AIs

**Files:** Create `src/ai/{knowledge,probability,genetic,index}.ts`, `src/ai/strategy.json` (parameters of `strategies/4.json`). Test: `test/ai.test.ts`.

**Produces:**
- `type Knowledge = { misses: ReadonlySet<Cell>; openHits: ReadonlySet<Cell>; sunk: ReadonlySet<Cell>; remaining: readonly number[] }`; `observe(side: Side): Knowledge`
- `type AiId = 'probability' | 'genetic'`; `type Ai = { id: AiId; name: string; summary: string; scores(k: Knowledge): number[]; target(k: Knowledge, random: Random): Cell }`; `AIS: Record<AiId, Ai>`

- [ ] Tests: `observe` exposes no unhit ship cell; a target is always unused, including with one cell left; Probability continues a line of two hits; Probability returns to a second ship's hit after sinking the first; over 500 seeded games Probability's mean is at most 48.8 and its worst below 100, and Genetic's mean is within 1.5 of 47.9.
- [ ] Implement. Probability counts the placements of each remaining ship that avoid misses and sunk cells; while open hits exist only placements through them count, weighted by how many they cover. Genetic keeps the original formula and exploration.
- [ ] Commit.

### Task 3: App state

**Files:** Create `src/app/{storage,scores,savedGame,sound,install,useBattle}.ts`. Test: `test/{storage,scores,savedGame}.test.ts`.

**Produces:** `load<T>(key: string, read: (value: unknown) => T): T`, `save(key: string, value: unknown): void` (never throw); `type Score = { name: string; shots: number; ai: AiId; date: string }`, `addScore(scores: readonly Score[], score: Score): Score[]` (fewest shots first, ten kept); `readGame(value: unknown): SavedGame | null` (rejects illegal fleets or shots).

- [ ] Tests: corrupt JSON, a throwing storage and a wrong shape each give the default; the eleventh-best score is dropped and ties keep the older one first; a saved battle round-trips.
- [ ] Implement, commit.

### Task 4: Interface

**Files:** Create `src/main.tsx`, `src/app/App.tsx`, `src/screens/{Home,Deploy,Battle,Watch}.tsx`, `src/ui/{Board,Ship,FleetStatus,Dialog}.tsx`, `src/styles/*.css`. Test: `e2e/{play,deploy,watch,access}.spec.ts`.

**Produces:** cells are buttons named like `B4, not fired`; the boards are `grid`s named `Enemy waters` and `Your waters`.

- [ ] Tests: win a whole battle and save a score; reload resumes; second click on a cell ignored; place by drag, tap and keyboard; bad drop returns the ship; heatmap toggles; AI vs AI finishes and pauses; axe finds nothing on any screen; no horizontal scroll at 360x640.
- [ ] Implement, look at screenshots at 360, 768 and 1440 px, fix, commit.

### Task 5: Offline and desktop

**Files:** Modify `vite.config.ts`; create `public/{_headers,favicon.svg,icons}`, `wrangler.jsonc`, `src-tauri/*`. Test: `e2e/offline.spec.ts`.

- [ ] Test: after one visit, with the network off, a reload starts a game.
- [ ] Implement, commit.

### Task 6: Pipeline

**Files:** Create `.github/workflows/{ci,desktop}.yml`.

- [ ] `ci.yml`: checks, browser tests (Chromium, Firefox), deploy from `master`, as on LocalSync. `desktop.yml`: Windows installer for pull requests that touch it, and a GitHub Release for `v*` tags.
- [ ] Commit.

### Task 7: README and clean-up

**Files:** Rewrite `README.md`; create `scripts/mockups.ts`, `docs/images/*`, `docs/architecture.md`; remove the Python version and its assets.

- [ ] Mockups render the real game in laptop and phone frames.
- [ ] Commit, open the pull request, protect `master`, create the Pages project, deploy after the merge, check the live site and the installer.
