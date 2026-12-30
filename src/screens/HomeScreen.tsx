import { CircleHelp, Download, MonitorDown, Trophy } from 'lucide-react';
import { useCallback, useState } from 'react';
import { AIS, type AiId } from '../ai/index.ts';
import { observe } from '../ai/knowledge.ts';
import { isDesktopApp, RELEASES_URL, SOURCE_URL, useInstall } from '../app/install.ts';
import type { Score } from '../app/scores.ts';
import type { Settings } from '../app/settings.ts';
import { useAiTurns } from '../app/useAiTurns.ts';
import { hrefOf } from '../app/useRoute.ts';
import { startBattle } from '../game/battle.ts';
import { randomFleet } from '../game/fleet.ts';
import { type Battle, countShots } from '../game/types.ts';
import { Board } from '../ui/Board.tsx';
import { Dialog } from '../ui/Dialog.tsx';
import { ScoreTable } from '../ui/ScoreTable.tsx';

const newHunt = () => startBattle(randomFleet(Math.random), randomFleet(Math.random));

/** The chosen AI hunting a random fleet, over and over. */
function Hunt({ ai }: { ai: AiId }) {
  const [battle, setBattle] = useState(newHunt);
  // Only one side is hunted: the turn always goes back to the first player.
  const advance = useCallback(
    (next: Battle) => setBattle(next.winner === null ? { ...next, turn: 0 } : newHunt()),
    [],
  );
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  useAiTurns(battle, [ai, null], still ? null : 650, advance);

  const side = battle.sides[1];
  return (
    <figure className="hunt">
      <Board
        name="Demonstration"
        side={side}
        showFleet
        heat={AIS[ai].scores(observe(side))}
        sweeping
      />
      <figcaption>
        Live: {AIS[ai].name} hunting a random fleet. <b>{countShots(side.shots.length)}</b> so far.
        The glow is where it wants to fire next.
      </figcaption>
    </figure>
  );
}

function Help({ onClose }: { onClose: () => void }) {
  return (
    <Dialog title="How to play" onClose={onClose}>
      <ol className="steps">
        <li>
          <b>Place five ships.</b> Drag them, or pick one and tap a square. They may touch but not
          overlap.
        </li>
        <li>
          <b>Take turns firing.</b> Pick a square in enemy waters. A cross is a hit, a dot is a
          miss.
        </li>
        <li>
          <b>Sink the whole fleet first.</b> A ship sinks when every square of it is hit.
        </li>
      </ol>
      <p>
        Turn on “Show the AI’s view” during a battle to see how your opponent rates every square of
        your waters. It only knows the results of its own shots.
      </p>
      <p>
        On a keyboard, move with the arrow keys, fire or place with Enter, and turn a ship with R.
      </p>
      {!isDesktopApp && (
        <p>
          To play offline, install the game from your browser’s menu. On iPhone and iPad, choose
          Share, then Add to Home Screen.
        </p>
      )}
    </Dialog>
  );
}

export function HomeScreen(props: {
  settings: Settings;
  onChange: (part: Partial<Settings>) => void;
  scores: readonly Score[];
  canResume: boolean;
}) {
  const [open, setOpen] = useState<'help' | 'scores' | null>(null);
  const install = useInstall();
  const { opponent } = props.settings;
  const close = () => setOpen(null);

  return (
    <>
      <div className="intro">
        <h1 className="wordmark">
          Battleship <span>AI</span>
        </h1>
        <p className="lead">
          Two AIs hunt your fleet in different ways. Watch one think, then beat it.
        </p>

        <fieldset className="opponents">
          <legend>Choose your opponent</legend>
          {Object.values(AIS).map((ai) => (
            <label key={ai.id}>
              <input
                type="radio"
                name="opponent"
                checked={ai.id === opponent}
                onChange={() => props.onChange({ opponent: ai.id })}
              />
              <span className="opponent-name">{ai.name}</span>
              <span className="opponent-summary">{ai.summary}</span>
            </label>
          ))}
        </fieldset>

        <div className="actions">
          {props.canResume && (
            <a className="button button-primary" href={hrefOf('battle')}>
              Resume battle
            </a>
          )}
          <a
            className={props.canResume ? 'button' : 'button button-primary'}
            href={hrefOf('deploy')}
          >
            {props.canResume ? 'New battle' : 'Play'}
          </a>
          <a className="button" href={hrefOf('watch')}>
            Watch AI vs AI
          </a>
        </div>

        <div className="extras">
          <button type="button" onClick={() => setOpen('help')}>
            <CircleHelp aria-hidden="true" /> How to play
          </button>
          <button type="button" onClick={() => setOpen('scores')}>
            <Trophy aria-hidden="true" /> High scores
          </button>
          {install && (
            <button type="button" onClick={install}>
              <Download aria-hidden="true" /> Install
            </button>
          )}
          {!isDesktopApp && (
            <a href={RELEASES_URL}>
              <MonitorDown aria-hidden="true" /> Get it for Windows
            </a>
          )}
        </div>
      </div>

      <Hunt key={opponent} ai={opponent} />

      <footer className="credits">
        Made by Dang Huu Loc, Nguyen Nhat Quang and Nguyen Quang Sang for an AI class.{' '}
        {!isDesktopApp && <a href={SOURCE_URL}>Source on GitHub</a>}
      </footer>

      {open === 'help' && <Help onClose={close} />}
      {open === 'scores' && (
        <Dialog title="High scores" onClose={close}>
          <ScoreTable scores={props.scores} />
        </Dialog>
      )}
    </>
  );
}
