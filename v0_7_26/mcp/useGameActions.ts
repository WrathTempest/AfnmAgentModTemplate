import { useLayoutEffect, useRef } from 'react';
import { registerGameAction, type GameAction } from './gameActions';

export function useGameActions(actions: Record<string, GameAction>) {
  const latest = useRef(actions);
  useLayoutEffect(() => {
    latest.current = actions;
  });
  const keys = JSON.stringify(Object.keys(actions));
  useLayoutEffect(() => {
    const disposers = Object.keys(latest.current).map((key) =>
      registerGameAction(() => latest.current[key]),
    );
    return () => disposers.forEach((dispose) => dispose());
  }, [keys]);
}
