import type { Buff } from './buff';
import type { BattleSchool } from './battleArt';
import type { WorldAspect } from './worldAspect';
import type { StoredStance, StoredStyle } from './entity';
import type { Realm } from './realm';
import type { Technique } from './technique';

// Animation image configuration for lifeforms (matches EnemyEntity structure)
export interface LifeFormAnimationImage {
  image: string;
  scale?: number;
  imageOffset?: { x: number; y: number };
}

export interface LifeFormImages {
  image: string;
  portrait?: string;

  // Animation images (optional - will use base image if not provided)
  supportImage?: LifeFormAnimationImage;
  defensiveImage?: LifeFormAnimationImage;
  utilityImage?: LifeFormAnimationImage;
  aggressiveImage?: LifeFormAnimationImage;
  offensiveImage?: LifeFormAnimationImage;
  hitImage?: LifeFormAnimationImage;
}

export interface LifeForm extends LifeFormImages {
  /** A founding species grants its descendants this biome and school. */
  worldAffinity?: { aspectId: WorldAspect['id']; school: BattleSchool };
  /** Human forms available to this lineage in the shaped world. */
  worldImages?: { male: LifeFormImages; female: LifeFormImages };
  role: string;
  species: string;
  unlockCost: { essence: string; amount: number }[];
  parentSpecies?: string;
  realm: Realm;
  buffs: Buff[];
  techniques: Technique[];
}

export interface LifeFormEntity {
  baseForm: string;
  essences: string[];

  stances: StoredStance[];
  currentStyle?: StoredStyle;
  storedStyles?: StoredStyle[];

  qiDroplets?: number;
  hp: number;

  evolutionTracking: Record<string, number>;
}
