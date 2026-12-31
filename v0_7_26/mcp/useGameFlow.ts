import { useContext, useLayoutEffect, useRef, type RefObject } from 'react';
import { GameDialogDepthContext } from '../components/game/GameDialogDepthContext';
import type { GameFlowBindingProps } from '../types/inventoryHelpers';
import { registerGameFlow } from './gameFlows';
import { isGameSurfaceAvailable } from './gameSurface';

export type GameFlowSource = GameFlowBindingProps['flow'];

/** Bind a domain operation to the lifetime and modal scope of its actual screen. */
export function useGameFlow(element: RefObject<HTMLElement | null>, flow: GameFlowSource) {
  const context = useContext(GameDialogDepthContext);
  const latest = useRef({ flow, priority: context?.priority ?? context?.depth });
  useLayoutEffect(() => {
    latest.current = { flow, priority: context?.priority ?? context?.depth };
  });
  useLayoutEffect(
    () =>
      registerGameFlow(() => {
        const root = element.current;
        if (!root || !isGameSurfaceAvailable(root)) return;
        const current = latest.current;
        const resolved = typeof current.flow === 'function' ? current.flow() : current.flow;
        return resolved && { ...resolved, priority: current.priority ?? resolved.priority };
      }),
    [element],
  );
}
