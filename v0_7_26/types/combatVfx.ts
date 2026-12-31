import type { Technique } from './technique';
import type { VfxModifier } from './vfx';

/** Presentation events. These never participate in combat calculations. */
export interface CombatVfxCue {
  technique: Technique;
  attack: boolean;
  /** Index in the executed cosmetic effect list that actually defeated the recipient. */
  lethalEffect?: number;
  modifiers?: VfxModifier[];
  /** A resolved special outcome. It never controls damage or survival. */
  outcome?: 'rescue';
  emitter?: {
    kind: 'buff' | 'artefact';
    name: string;
    avatar?: boolean;
    instance?: string;
  };
}
