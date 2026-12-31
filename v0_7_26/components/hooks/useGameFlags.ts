import { useContext } from 'react';
import { GameFlags, GameFlagsContext } from '../contexts/gameFlags/createGameFlagsContext';

export const useGameFlags = (): GameFlags => {
  const context = useContext(GameFlagsContext);
  if (!context) {
    return { flags: {}, flagsJSON: '' };
  }
  return context.get();
};

const EMPTY_GAME_FLAGS: GameFlags = { flags: {}, flagsJSON: '' };

/**
 * Returns the lazy flags getter without computing the flags. Use this when a
 * component or provider needs the flags only inside a callback (e.g. on
 * demand), so the flag computation (which includes a `JSON.stringify` of the
 * whole flags object) runs only when that callback actually fires, not on every
 * render. Prefer plain {@link useGameFlags} when you need the flags during
 * render.
 */
export const useGameFlagsGetter = (): (() => GameFlags) => {
  const context = useContext(GameFlagsContext);
  if (!context) {
    return () => EMPTY_GAME_FLAGS;
  }
  return context.get;
};
