import { type FormEvent, useCallback, useState } from 'react';
import { AIS } from '../ai/index.ts';
import { observe } from '../ai/knowledge.ts';
import type { Game } from '../app/savedGame.ts';
import type { Score } from '../app/scores.ts';
import type { Settings } from '../app/settings.ts';
import { useAiTurns } from '../app/useAiTurns.ts';
import { hrefOf } from '../app/useRoute.ts';
import { useShotSounds } from '../app/useShotSounds.ts';
import { fire, shipAt, sunkShips } from '../game/battle.ts';
import { type Battle, type Cell, cellName, countShots, type Side } from '../game/types.ts';
import { Board, shipName } from '../ui/Board.tsx';
import { Dialog } from '../ui/Dialog.tsx';
import { FleetStatus } from '../ui/FleetStatus.tsx';
import { HeatLegend } from '../ui/HeatLegend.tsx';
import { HeatToggle } from '../ui/HeatToggle.tsx';
import { ScoreTable } from '../ui/ScoreTable.tsx';
import { TopBar } from '../ui/TopBar.tsx';

const AI_DELAY = 900;

/** What the last shot at a side did, such as "B4: Cruiser sunk". */
function lastResult(side: Side, showNames: boolean): string | null {
  const cell = side.shots.at(-1);
  if (cell === undefined) return null;
  const ship = shipAt(side.fleet, cell);
  if (!ship) return `${cellName(cell)}, miss`;
  if (sunkShips(side).includes(ship)) return `${cellName(cell)}, ${shipName(ship)} sunk`;
  return `${cellName(cell)}, ${showNames ? `${shipName(ship)} ` : ''}hit`;
}

function Result(props: {
  game: Game;
  settings: Settings;
  scores: readonly Score[];
  onScore: (score: Score) => void;
  onChange: (part: Partial<Settings>) => void;
  onClose: () => void;
}) {
  const { battle, opponent } = props.game;
  const [saved, setSaved] = useState(false);
  const won = battle.winner === 0;
  const shots = battle.sides[1].shots.length;
  const enemy = AIS[opponent].name;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const name = props.settings.name.trim() || 'Player';
    const now = new Date();
    const date = [now.getFullYear(), now.getMonth() + 1, now.getDate()]
      .map((part) => String(part).padStart(2, '0'))
      .join('-');
    props.onScore({ name, shots, opponent, date });
    setSaved(true);
  };

  return (
    <Dialog title={won ? 'You won' : 'You lost'} onClose={props.onClose}>
      <p>
        {won
          ? `You sank the whole fleet in ${shots} shots.`
          : `${enemy} sank your fleet in ${battle.sides[0].shots.length} shots. You had sunk ${sunkShips(battle.sides[1]).length} of 5 ships.`}
      </p>
      {won && !saved && (
        <form className="save-score" onSubmit={submit}>
          <label htmlFor="player-name">Name for the high scores</label>
          <div>
            <input
              id="player-name"
              maxLength={20}
              autoComplete="nickname"
              value={props.settings.name}
              onChange={(event) => props.onChange({ name: event.target.value })}
            />
            <button type="submit" className="button">
              Save score
            </button>
          </div>
        </form>
      )}
      {saved && <ScoreTable scores={props.scores} />}
      <div className="actions">
        <a className="button button-primary" href={hrefOf('deploy')}>
          Play again
        </a>
        <button type="button" className="button" onClick={props.onClose}>
          View the boards
        </button>
      </div>
    </Dialog>
  );
}

export function BattleScreen(props: {
  game: Game;
  onBattle: (battle: Battle) => void;
  settings: Settings;
  onChange: (part: Partial<Settings>) => void;
  scores: readonly Score[];
  onScore: (score: Score) => void;
}) {
  const { game, settings, onBattle } = props;
  const { battle, opponent } = game;
  const [yours, theirs] = battle.sides;
  const ai = AIS[opponent];
  const over = battle.winner !== null;
  const [showResult, setShowResult] = useState(true);

  useAiTurns(battle, [null, opponent], AI_DELAY, onBattle);
  useShotSounds(battle, settings.sound, true);

  const shoot = useCallback(
    (cell: Cell) => {
      if (battle.turn === 0) onBattle(fire(battle, cell));
    },
    [battle, onBattle],
  );

  const yourTurn = !over && battle.turn === 0;
  const yourLast = lastResult(theirs, false);
  const theirLast = lastResult(yours, true);
  const headline = over
    ? battle.winner === 0
      ? 'You won.'
      : `${ai.name} won.`
    : yourTurn
      ? 'Your turn. Fire at enemy waters.'
      : `${ai.name} is searching your waters.`;

  return (
    <>
      <TopBar title={`Battle against ${ai.name}`} settings={settings} onChange={props.onChange} />
      <p className="status status-battle" role="status" data-turn={yourTurn ? 'you' : 'enemy'}>
        <b>{headline}</b>{' '}
        <span>
          {yourLast && `You: ${yourLast}. `}
          {theirLast && `${ai.name}: ${theirLast}.`}
        </span>
      </p>
      <div className="boards" data-turn={yourTurn ? 'you' : 'enemy'}>
        <section className="waters waters-enemy">
          <h2>
            Enemy waters <small>{countShots(theirs.shots.length)}</small>
          </h2>
          <Board
            name="Enemy waters"
            side={theirs}
            showFleet={over}
            onCell={yourTurn ? shoot : undefined}
          />
          <FleetStatus side={theirs} label="Enemy ships" />
        </section>
        <section className="waters waters-yours">
          <h2>
            Your waters <small>{countShots(yours.shots.length)}</small>
          </h2>
          <Board
            name="Your waters"
            side={yours}
            showFleet
            heat={settings.heatmap && !over ? ai.scores(observe(yours)) : undefined}
            sweeping={!over && !yourTurn}
          />
          <FleetStatus side={yours} label="Your ships" />
        </section>
      </div>
      <div className="battle-tools">
        <HeatToggle label="Show the AI’s view" settings={settings} onChange={props.onChange} />
        {settings.heatmap && !over && <HeatLegend />}
        {over && (
          <a className="button button-primary" href={hrefOf('deploy')}>
            Play again
          </a>
        )}
      </div>
      {over && showResult && (
        <Result
          game={game}
          settings={settings}
          scores={props.scores}
          onScore={props.onScore}
          onChange={props.onChange}
          onClose={() => setShowResult(false)}
        />
      )}
    </>
  );
}
