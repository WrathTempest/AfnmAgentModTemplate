import { useRef } from 'react';
import { useGameFlow, type GameFlowSource } from './useGameFlow';

/** Place inside the owning dialog so both visibility and modal priority match. */
export function GameFlowBinding({ flow }: { flow: GameFlowSource }) {
  const element = useRef<HTMLSpanElement>(null);
  useGameFlow(element, flow);
  return (
    <span
      ref={element}
      style={{ position: 'absolute', width: 1, height: 1, pointerEvents: 'none' }}
    />
  );
}
