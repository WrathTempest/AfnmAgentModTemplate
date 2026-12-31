import type { Rarity } from './rarity';
import type { Realm } from './realm';
import type { UpgradeCraftingTechniqueMastery } from './craftingTechnique';
import type { Translatable } from './translatable';
const _intimateStats = ['satisfaction', 'energy', 'painThreshold'] as const;
export type IntimateStat = (typeof _intimateStats)[number];

const _intimateResources = ['pain', 'harmony', 'excitement', 'rhythm'] as const;
export type IntimateResource = (typeof _intimateResources)[number];

export type DualCultivationReceiving = 'satisfaction' | 'pain';
export type DualCultivationReceivingImages = Partial<Record<DualCultivationReceiving, string>>;

/** The last matching override wins. Missing idle art falls back to the active regular idle. */
export interface DualCultivationArtOverride {
  image?: string;
  condition?: string;
  lastUsedTechnique?: string;
}

export interface PlayerDualCultivationArtOverride extends DualCultivationArtOverride {
  givingImages?: Partial<Record<DualCultivationReceiving, string>>;
}

const _intimateTechniqueTypes = ['rough', 'tender', 'passionate'] as const;
export type IntimateTechniqueType = (typeof _intimateTechniqueTypes)[number];

export const intimateTechniqueTypeToName: Record<IntimateTechniqueType, string> = {
  rough: 'Rough',
  tender: 'Tender',
  passionate: 'Passionate',
};

export const intimateResourceToName: Record<IntimateResource, string> = {
  pain: 'Pain',
  harmony: 'Harmony',
  excitement: 'Excitement',
  rhythm: 'Rhythm',
};

export const dualCultivationCompletionStateToName: Record<string, string> = {
  success: 'Success',
  failure: 'Failure',
};

export type IntimateTrait = {
  name: string;
  description: Translatable;
  stats: Partial<Record<IntimateStat, number>>;
  typeMultiplier: Partial<Record<IntimateTechniqueType, number>>;
};

export type IntimateTechnique = {
  name: string;
  displayName?: Translatable;
  condition: string;
  type: IntimateTechniqueType;
  icon: string;
  tooltip?: string;
  energyCost: number;
  resourceCosts?: { resource: IntimateResource; amount: number }[];
  masteryBuffs?: IntimateMasteryBuff[];
  energyRefund?: number;
  satisfactionLoss?: number;
  upgradeMasteries?: Record<string, IntimateMasteryRarityMap>;
  effects: IntimateTechniqueEffect[];
};

export type IntimateTechniqueEffect = SatisfactionEffect | ResourceEffect;

interface SatisfactionEffect {
  upgradeKey?: string;
  kind: 'satisfaction';
  amount: number;
}

interface ResourceEffect {
  upgradeKey?: string;
  kind: IntimateResource;
  amount: number;
}

export interface DualCultivationMessage {
  id: number;
  text: Translatable;

  bindPoint: 'energy' | 'satisfaction' | 'resource' | 'player' | 'partner';
  color: string;

  position?: { x: number; y: number };

  lifetime: number;
  elapsed?: number;
}

export const satisfactionLossPerTurn = 10;
export const satisfactionLossPerPain = 5;

export interface IntimateMasteryBuff {
  stat: 'energyCost' | 'satisfaction';
  percentage: number;
  duration: number;
  turns: number;
}

export type IntimateMasteryEffect =
  | { kind: 'createBuff'; buff: IntimateMasteryBuff }
  | {
      kind: 'energyRefund' | 'satisfaction' | 'reduceLoss';
      amount: number;
      condition: { kind: 'chance'; percentage: number };
    };

export type IntimateMastery =
  | { kind: 'energyCost' | 'satisfaction' | 'reduceLoss'; percentage: number }
  | { kind: 'effect'; effects: IntimateMasteryEffect[] }
  | UpgradeCraftingTechniqueMastery;

export type IntimateMasteryRarityMap = Record<Rarity, IntimateMastery | undefined> & {
  rarity: Rarity;
  condition?: string;
};

export type IntimateMasteryKindMap = Record<
  IntimateTechniqueEffect['kind'],
  Record<string, IntimateMasteryRarityMap>
>;
export type IntimateMasteryPool = Record<Exclude<Realm, 'mundane'>, IntimateMasteryKindMap>;
