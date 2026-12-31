import type { BattleArt } from './battleArt';
import type { Position } from './breakthrough';
import type { LifeFormImages } from './life';
import type { WorldSceneSite } from './worldSceneSite';
import type { Translatable } from './translatable';
import type { WorldTerrainCell } from './worldAspectRendering';
import type { WorldProvince } from './worldShaping';
import type { WorldSceneAnimation } from './worldSceneAnimation';

export interface WorldScene {
  id: string;
  inputs: {
    /** Place the stage on the waterline instead of beside the landmark. */
    shoreline?: boolean;
    /** Additional constraints on the actual shoreline, crossing or other scenery. */
    site?: (site: WorldSceneSite, features: WorldSceneInputs['features']) => boolean;
    location?: (location: WorldSceneLocation) => boolean;
    features?: Record<string, (feature: WorldSceneFeature) => boolean>;
    /** Restrictions when recruiting nearby travellers for a performance.
     * An explicit cast can still run the scene independently. */
    gathering?: { range?: number; courier?: boolean; hostile?: readonly string[] };
    /** Higher weights are more likely. A penalty adds a fixed cost when comparing casts. */
    weight?: (inputs: WorldSceneInputs) => number | { weight: number; penalty: number };
    participants?: Record<string, (participant: WorldSceneParticipant) => boolean>;
  };
  steps: readonly WorldSceneStep[];
}

export type WorldSceneStep =
  | WorldSceneAnimation
  | { kind: 'choice'; options: readonly (readonly WorldSceneStep[])[] }
  | {
      kind: 'update';
      /** The result a resident is working towards, if it should appear in their plans. */
      aim?: Translatable;
      apply(inputs: WorldSceneInputs): void;
    }
  | {
      kind: 'branch';
      when(inputs: WorldSceneInputs): boolean;
      then: readonly WorldSceneStep[];
      otherwise?: readonly WorldSceneStep[];
    };

/** Named inputs stay bound to the same objects throughout a scene. */
export interface WorldSceneInputs {
  /** Optional seeded random source for reproducible branch selection. */
  random?: () => number;
  /** Previous performances of this scene. Rotate the alternatives on repeated visits. */
  visits?: number;
  /** Select an independent appearance from the local population for a summoned figure. */
  inhabitant?: (seed: number) => LifeFormImages;
  /** The resident who noticed this opportunity, when selected during a walk. */
  initiator?: WorldSceneParticipant;
  location: WorldSceneLocation;
  features: Record<string, WorldSceneFeature>;
  participants: Record<string, WorldSceneParticipant>;
}

export interface WorldSceneInput {
  tags: Set<string>;
  state: Record<string, string | number | boolean | undefined>;
}

export interface WorldSceneLocation extends WorldSceneInput {
  province: WorldProvince;
  /** The martial art assigned to this training ground. */
  martial?: BattleArt;
  site?: WorldSceneSite;
  /** Surveyed positions in local map units, keyed by participant or landmark. */
  marks?: Record<string, Position>;
}

export interface WorldSceneFeature extends WorldSceneInput {
  cell: WorldTerrainCell;
}

export interface WorldSceneParticipant extends WorldSceneInput {
  name?: string;
  /** Stable variation for this traveller's equipment and supplies. */
  seed?: number;
  calling: WorldCalling;
  item?: string;
  plan?: WorldScene['id'][];
}

export interface WorldCalling {
  id: string;
  displayName: Translatable;
}
