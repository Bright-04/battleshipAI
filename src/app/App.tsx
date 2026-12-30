import { useCallback, useEffect, useRef, useState } from 'react';
import { startBattle } from '../game/battle.ts';
import { randomFleet } from '../game/fleet.ts';
import type { Battle, Fleet } from '../game/types.ts';
import { BattleScreen } from '../screens/BattleScreen.tsx';
import { DeployScreen } from '../screens/DeployScreen.tsx';
import { HomeScreen } from '../screens/HomeScreen.tsx';
import { WatchScreen } from '../screens/WatchScreen.tsx';
import { type Game, readGame, writeGame } from './savedGame.ts';
import { addScore, readScores } from './scores.ts';
import { readSettings, type Settings } from './settings.ts';
import { load, save } from './storage.ts';
import { go, useRoute } from './useRoute.ts';

export function App() {
  const route = useRoute();
  const [settings, setSettings] = useState(() => load('settings', readSettings));
  const [scores, setScores] = useState(() => load('scores', readScores));
  const [game, setGame] = useState(() => load('game', readGame));
  const [fleet, setFleet] = useState<Fleet>([]);

  useEffect(() => save('settings', settings), [settings]);
  useEffect(() => save('scores', scores), [scores]);
  useEffect(
    () => save('game', game && game.battle.winner === null ? writeGame(game) : null),
    [game],
  );

  const change = useCallback(
    (part: Partial<Settings>) => setSettings((old) => ({ ...old, ...part })),
    [],
  );
  const setBattle = useCallback(
    (battle: Battle) => setGame((old: Game | null) => old && { ...old, battle }),
    [],
  );

  // A battle address without a battle, such as an old bookmark, leads home.
  const screen = route === 'battle' && !game ? 'home' : route;

  // Screen readers and keyboards start at the top of each new screen.
  const main = useRef<HTMLElement>(null);
  const shown = useRef(screen);
  useEffect(() => {
    if (shown.current === screen) return;
    shown.current = screen;
    window.scrollTo(0, 0);
    main.current?.focus();
  }, [screen]);

  return (
    <main ref={main} tabIndex={-1} className={`screen screen-${screen}`}>
      {screen === 'home' && (
        <HomeScreen
          settings={settings}
          onChange={change}
          scores={scores}
          canResume={game !== null && game.battle.winner === null}
        />
      )}
      {screen === 'deploy' && (
        <DeployScreen
          opponent={settings.opponent}
          fleet={fleet}
          onFleet={setFleet}
          onStart={(ready) => {
            setGame({
              opponent: settings.opponent,
              battle: startBattle(ready, randomFleet(Math.random)),
            });
            go('battle');
          }}
        />
      )}
      {screen === 'battle' && game && (
        <BattleScreen
          game={game}
          onBattle={setBattle}
          settings={settings}
          onChange={change}
          scores={scores}
          onScore={(score) => setScores((old) => addScore(old, score))}
        />
      )}
      {screen === 'watch' && <WatchScreen settings={settings} onChange={change} />}
    </main>
  );
}
