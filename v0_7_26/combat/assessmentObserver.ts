import type { CurrentCombatState } from '../types/combat';
import type { CombatEntity } from '../types/entity';
import type { DamageType } from '../types/DamageType';

export interface AssessmentDamage {
  raw: number;
  health: number;
  barrier: number;
  temporaryHealth: number;
  layerIncoming: AssessmentLayerIncoming;
  mitigation: {
    weakness: number;
    defense: number;
    protection: number;
    damageReduction: number;
    interceptors: number;
    guardians: number;
  };
  type: DamageType | undefined;
}

export interface AssessmentLayerIncoming {
  weakness: number;
  defense: number;
  protection: number;
  damageReduction: number;
  interceptors: number;
  guardians: number;
  barrierAbsorbed: number;
  temporaryHealthAbsorbed: number;
  healing: number;
}

// A category can act at several points in the pipeline. Weight its reductions
// by the damage entering the stages that actually reduced the hit.
export const mitigationStageIncoming = (...stages: Array<readonly [number, number]>): number =>
  stages.reduce((sum, [before, after]) => sum + (before > after ? before : 0), 0);

type DamageObserver = (
  state: CurrentCombatState,
  receiver: CombatEntity,
  measurement: AssessmentDamage,
  dealer: CombatEntity | undefined,
) => void;

// Installed only around synchronous assessment chunks, never across an await.
let observer: DamageObserver | undefined;
export const withAssessmentObserver = <T>(next: DamageObserver, run: () => T): T => {
  const previous = observer;
  observer = next;
  try {
    return run();
  } finally {
    observer = previous;
  }
};

export const observeAssessmentDamage: DamageObserver = (state, receiver, measurement, dealer) => {
  observer?.(state, receiver, measurement, dealer);
};

export const isAssessingCombat = (): boolean => observer !== undefined;
