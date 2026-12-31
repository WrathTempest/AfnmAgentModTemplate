import { useEffect } from 'react';
import { useStore } from 'react-redux';
import type { RootState } from '../store';
import { readGameState } from './readGameState';
import { listGameActions, performGameAction } from './gameActions';
import { configureGame } from './configureGame';
import { listGameFlows, runGameFlow } from './gameFlows';

export function GameMcpBridge() {
  const store = useStore<RootState>();
  useEffect(
    () =>
      window.gameMcp?.onRequest((request) => {
        switch (request.kind) {
          case 'listFlows':
            return listGameFlows(request.query);
          case 'runFlow':
            return runGameFlow(request.input);
          case 'query':
            return readGameState(store.getState(), request.query);
          case 'listActions':
            return listGameActions(request.query);
          case 'act':
            return performGameAction(request.id);
          case 'configureStance':
          case 'configureStyle':
          case 'switchStyle':
          case 'configureCraftingLoadout':
            return configureGame(store, request);
        }
      }),
    [store],
  );
  return null;
}
