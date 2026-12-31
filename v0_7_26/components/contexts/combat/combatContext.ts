import React from 'react';

export const combatSpeeds = [
  'Manual',
  'Very Slow',
  'Slow',
  'Normal',
  'Fast',
  'Very Fast',
  'Instant',
  'Instant (Animated)',
];
export type CombatSpeed = (typeof combatSpeeds)[number];

/** A buff panel's dragged offset in px from the screen centre. */
export interface BuffPanelPosition {
  x: number;
  y: number;
}

export interface CombatContextProps {
  speed: CombatSpeed;
  setSpeed: (speed: CombatSpeed) => void;
  previousSpeed: CombatSpeed;
  speedMult: number;
  /** Keys of the entities (e.g. 'player', 'enemy', 'player-party-0') whose full
   *  buff list is currently pinned to the screen, in z-order (last = frontmost).
   *  Shared across every CombatBuffBar so several can be open at once. Persisted,
   *  so a panel left open carries into the next combat. */
  openBuffPanelKeys: string[];
  /** Last-dragged position per entity key, kept even after that panel closes so
   *  reopening the same entity's panel restores where it was left. Persisted. */
  buffPanelPositions: Record<string, BuffPanelPosition>;
  toggleBuffPanel: (key: string) => void;
  closeBuffPanel: (key: string) => void;
  moveBuffPanel: (key: string, position: BuffPanelPosition) => void;
  bringBuffPanelToFront: (key: string) => void;
}

export const CombatContext = React.createContext<CombatContextProps>({
  speed: 'Normal',
  setSpeed: () => {},
  previousSpeed: 'Normal',
  speedMult: 1,
  openBuffPanelKeys: [],
  buffPanelPositions: {},
  toggleBuffPanel: () => {},
  closeBuffPanel: () => {},
  moveBuffPanel: () => {},
  bringBuffPanelToFront: () => {},
});
