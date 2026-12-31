import type { ForgingThresholds } from './forgeThreshold';
import type { Buff } from './buff';
import type { TechniqueElement } from './element';
import type { Translatable } from './translatable';

export const physicalStatistics = [
  'eyes',
  'meridians',
  'dantian',
  'muscles',
  'digestion',
  'flesh',
] as const;
export const socialStatistics = [
  'age',
  'lifespan',
  'charisma',
  'battlesense',
  'craftskill',
  'artefactslots',
  'talismanslots',
  'condenseEfficiency',
  'pillsPerRound',
  'pillReplication',
] as const;
export const craftingStatistics = [
  'maxpool',
  'pool',
  'maxtoxicity',
  'toxicity',
  'resistance',
  'itemEffectiveness',
  'control',
  'intensity',
  'critchance',
  'critmultiplier',
  'overcrit',
  'overcritCapBonus',
  'pillsPerRound',
  'pillReplication',
  'production',
  'refinementCritChance',
  'cauldronBoost',
  'flameBoost',
  'extraFlameSlots',
  'qiCostReduction',
  'qiCostPenalty',
  'stabilityCostReduction',
  'stabilityCostPenalty',
  'successChanceBonus',
  'poolCostFlat',
  'completionBoost',
  'perfectionBoost',
  'stabilityBoost',
  'qiBoost',
] as const;

export const combatStatistics = [
  'maxhp',
  'hp',
  'maxbarrier',
  'barrier',
  'maxtoxicity',
  'toxicity',
  'resistance',
  'pillsPerRound',
  'itemEffectiveness',
  'power',
  'artefactpower',
  'artefactCritChance',
  'critchance',
  'defense',
  'protection',
  'dr',
  'barrierDR',
  'barrierMitigation',
  'barrierDegenReduction',
  'lifesteal',
  'critmultiplier',
  'vulnerability',
  'weakness',
  'fistBoost',
  'blossomBoost',
  'weaponBoost',
  'cloudBoost',
  'bloodBoost',
  'celestialBoost',
  'noneBoost',
  'fistAffinity',
  'blossomAffinity',
  'weaponAffinity',
  'cloudAffinity',
  'bloodAffinity',
  'celestialAffinity',
  'noneAffinity',
  'qiDroplets',
  'excessDropletsCost',
  'excessDropletsBarrierCost',
  'dropletBoost',
  'dropletCostReduction',
  'openerBoost',
  'finisherBoost',
  'fistDisabled',
  'bloodDisabled',
  'blossomDisabled',
  'cloudDisabled',
  'celestialDisabled',
  'weaponDisabled',
  'noneDisabled',
  'pillsDisabled',
  'dropletsDisabled',
  'fistResistance',
  'blossomResistance',
  'weaponResistance',
  'cloudResistance',
  'bloodResistance',
  'celestialResistance',
  'damageBoost',
  'healingBoost',
  'barrierBoost',
  'temphpBoost',
  'temphpDecayReduction',
  'overheal',
  'vitalOverheal',
  'barrierBleed',
  'formationPartRecovery',
  'pillReplication',
  'overcrit',
  'overcritCapBonus',
  'temphp',
  'lifeToBarrier',
  'barrierBleedImmunity',
] as const;

export type PhysicalStatistic = (typeof physicalStatistics)[number];
export const physicalStatEffects = [
  'maxhp',
  'power',
  'artefactpower',
  'maxbarrier',
  'control',
  'intensity',
  'maxpool',
  'critchance',
  'combatCritMultiplier',
  'craftingCritMultiplier',
  'resistance',
  'itemEffectiveness',
  'barrierMitigation',
  'startBarrier',
  'qiAbsorption',
  'masteryPoints',
] as const;
export type PhysicalStatEffect = (typeof physicalStatEffects)[number];

export interface PhysicalStatScaleStep {
  thresholds?: ForgingThresholds;
  /** Percent of the base value, or a direct addition to a percentage stat. */
  percentPerPoint: number;
  /** Overrides the step once this physical stat is forged. Zero disables scaling. */
  forgedPercentPerPoint?: number;
  /** Additive bonus to stat if stat crosses threshold*/
  minorThreshold?: number;
}

export interface PhysicalStatScaling {
  /** Value when all physical stats are at baseStatNumber, before realm scaling. */
  base: number;
  label: Translatable;
  /** 10 adds 10% of base to a flat stat and changes a 20% stat to 30%. */
  scalingMode: 'percentOfBase' | 'percentagePoints';
  /** Progression bonuses ignore combat and crafting physical-stat penalties. */
  usesBaseStats?: boolean;
  steps: Partial<Record<PhysicalStatistic, PhysicalStatScaleStep>>;
}

export type ForgedPhysicalStats = Partial<Record<PhysicalStatistic, boolean>>;

export type SocialStatistic = (typeof socialStatistics)[number];
export type CraftingStatistic = (typeof craftingStatistics)[number];
export type CombatStatistic = (typeof combatStatistics)[number];

/** Number of combat stats; the length of a per-entity computed-stat vector. */
export const combatStatCount = combatStatistics.length;

/**
 * Dense index for each combat stat name. Lets the combat hot path memoise
 * computed stats in a packed array keyed by integer instead of growing a
 * string-keyed object per stat slot (which transitions hidden classes on every
 * new stat and hashes on every read). Names not in `combatStatistics` return
 * undefined, which is how callers distinguish a stat from a buff-aggregation key.
 */
export const combatStatIndex: Readonly<Record<string, number>> = Object.freeze(
  combatStatistics.reduce<Record<string, number>>((acc, stat, i) => {
    acc[stat] = i;
    return acc;
  }, {}),
);

export const baseStatNumber = 10;
/** Explicit baseline for reference calculations and test fixtures. */
export const basePhysicalStats: Readonly<Record<PhysicalStatistic, number>> = {
  eyes: baseStatNumber,
  meridians: baseStatNumber,
  dantian: baseStatNumber,
  muscles: baseStatNumber,
  digestion: baseStatNumber,
  flesh: baseStatNumber,
};
export const expectedHpPerFlesh = 1000;
export const expectedPowerPerMuscle = 100;
export const expectedDefensePerSkin = 100;
export const expectedToxicityPerDigestion = 10;
export const expectedPoolPerDantian = 18;
export const expectedPoolPerFlesh = expectedPoolPerDantian / 2;
export const expectedControlPerMeridian = 1;
export const expectedIntensityPerMuscle = 1;
export const expectedComprehensionPerDantian = 10;
export const expectedArtefactPowerPerMeridian = 100;
export const expectedBarrierPerDantian = 1000;
/** Percentage of Max Barrier each point of Meridians fills at the start of combat. */
export const startingBarrierPercentPerMeridian = 3;
export const baseTempHpDecayRate = 0.15;

export const baseQiPerBreakthrough = 1000;

export type CombatStatsMap = { [key in CombatStatistic]: number };
export type CraftingStatsMap = { [key in CraftingStatistic]: number } & {
  /** Current Qi Droplets available during this craft (seeded from the player at craft start). */
  qiDroplets?: number;
  /** Maximum Qi Droplets, derived from the player + breakthrough at craft start. */
  maxqiDroplets?: number;
};

export const combatStatToName: { [key in CombatStatistic]: string } = {
  maxhp: 'Max Health',
  hp: 'Health',
  maxbarrier: 'Max Barrier',
  barrier: 'Barrier',
  maxtoxicity: 'Max Toxicity',
  resistance: 'Toxicity Resistance',
  toxicity: 'Toxicity',
  power: 'Power',
  artefactpower: 'Artefact Power',
  artefactCritChance: 'Artefact Crit Chance',
  critchance: 'Crit Chance',
  defense: 'Armour',
  protection: 'Protection',
  dr: 'Damage Resistance',
  barrierDR: 'Barrier Resistance',
  barrierMitigation: 'Barrier Effectiveness',
  barrierDegenReduction: 'Barrier Degeneration Reduction',
  lifesteal: 'Life Steal',
  critmultiplier: 'Crit Multiplier',
  vulnerability: 'Vulnerability',
  weakness: 'Weakness',
  fistBoost: 'Fist Boost',
  blossomBoost: 'Blossom Boost',
  weaponBoost: 'Weapon Boost',
  cloudBoost: 'Cloud Boost',
  bloodBoost: 'Blood Boost',
  celestialBoost: 'Celestial Boost',
  noneBoost: 'Neutral Boost',
  qiDroplets: 'Qi Droplets',
  excessDropletsCost: 'Excess Droplet Cost (Health)',
  excessDropletsBarrierCost: 'Excess Droplet Cost (Barrier)',
  dropletBoost: 'Droplet Boost',
  dropletCostReduction: 'Droplet Cost Reduction',
  openerBoost: 'Opener Boost',
  finisherBoost: 'Finisher Boost',
  fistAffinity: 'Fist Root',
  blossomAffinity: 'Blossom Root',
  weaponAffinity: 'Weapon Root',
  cloudAffinity: 'Cloud Root',
  bloodAffinity: 'Blood Root',
  celestialAffinity: 'Celestial Root',
  noneAffinity: 'Qi Root',
  fistDisabled: '<n>Fist</n> techniques are disabled',
  bloodDisabled: '<n>Blood</n> techniques are disabled',
  blossomDisabled: '<n>Blossom</n> techniques are disabled',
  cloudDisabled: '<n>Cloud</n> techniques are disabled',
  celestialDisabled: '<n>Celestial</n> techniques are disabled',
  weaponDisabled: '<n>Weapon</n> techniques are disabled',
  noneDisabled: '<n>Neutral</n> techniques are disabled',
  pillsDisabled: 'Items are disabled',
  dropletsDisabled: 'Qi Droplets are disabled',
  pillsPerRound: 'Items Per Round',
  itemEffectiveness: 'Item Effectiveness',
  fistResistance: 'Fist Resistance',
  blossomResistance: 'Blossom Resistance',
  weaponResistance: 'Weapon Resistance',
  cloudResistance: 'Cloud Resistance',
  bloodResistance: 'Blood Resistance',
  celestialResistance: 'Celestial Resistance',
  damageBoost: 'Damage Boost',
  healingBoost: 'Healing Boost',
  barrierBoost: 'Barrier Boost',
  temphpBoost: 'Temporary Health Boost',
  temphpDecayReduction: 'Temporary Health Decay Reduction',
  overheal: 'Bulwark Overheal',
  vitalOverheal: 'Vital Overheal',
  barrierBleed: 'Barrier Bleed',
  lifeToBarrier: 'Maximum Barrier per Reserved Health',
  barrierBleedImmunity: 'Barrier Bleed Immunity',
  formationPartRecovery: 'Formation Part Recovery',
  pillReplication: 'Pill Replication',
  overcrit: 'Overcrit',
  overcritCapBonus: 'Overcrit Cap Bonus',
  temphp: 'Temporary Health',
};

export const combatStatToDescription: { [key in CombatStatistic]: string } = {
  maxhp: 'The amount of damage you can take before you are unable to continue.',
  hp: '',
  maxbarrier:
    'The maximum you can increase your barrier to without it degenerating after each technique.',
  barrier: '',
  maxtoxicity:
    'The quantity of pills you can take before your body becomes unable to digest any more.',
  resistance:
    'Your resistance to the effects of pill toxicity, increasing the number of pills you can digest.',
  toxicity: '',
  power:
    'The strength of your techniques. This affects damage dealt, healing, barrier gained, and the strength of your buffs and debuffs.',
  defense:
    'Your base resistance to damage to your health. Damage taken by your barrier is not affected.',
  protection: '',
  dr: '',
  barrierDR: '',
  lifesteal: '',
  critchance:
    'Your chance to get a critical effect on damage, healing, and barrier. Crit Chance above <num>100%</num> converts to bonus crit multiplier at a <num>1:1.5</num> ratio.',
  critmultiplier: '',
  vulnerability: '',
  weakness: '',
  artefactpower: "The strength of your artefact's techniques and your Formation Parts.",
  artefactCritChance: 'Additional critical hit chance for your artefact techniques.',
  fistBoost: '',
  blossomBoost: '',
  weaponBoost: '',
  cloudBoost: '',
  bloodBoost: '',
  celestialBoost: '',
  noneBoost: '',
  barrierMitigation:
    'Controls how efficiently your barrier absorbs damage, with diminishing returns. Barrier always blocks damage first before health is lost.',
  barrierDegenReduction: '',
  qiDroplets: '',
  excessDropletsCost: '',
  excessDropletsBarrierCost: '',
  dropletBoost: '',
  dropletCostReduction: '',
  openerBoost: '',
  finisherBoost: '',
  fistAffinity: '',
  blossomAffinity: '',
  weaponAffinity: '',
  cloudAffinity: '',
  bloodAffinity: '',
  celestialAffinity: '',
  noneAffinity: '',
  fistDisabled: '',
  bloodDisabled: '',
  blossomDisabled: '',
  cloudDisabled: '',
  celestialDisabled: '',
  weaponDisabled: '',
  noneDisabled: '',
  pillsDisabled: '',
  dropletsDisabled: '',
  fistResistance: '',
  blossomResistance: '',
  weaponResistance: '',
  cloudResistance: '',
  bloodResistance: '',
  celestialResistance: '',
  pillsPerRound: '',
  itemEffectiveness: 'The effectiveness of your pills, concoctions, and formation parts.',
  damageBoost: '',
  healingBoost: '',
  barrierBoost: '',
  temphpBoost: '',
  temphpDecayReduction: '',
  overheal: '',
  vitalOverheal: '',
  barrierBleed: '',
  lifeToBarrier: '',
  barrierBleedImmunity: '',
  formationPartRecovery:
    'Each point of <n>Formation Part Recovery</n> returns a <n>Formation Part</n> used in combat back to your Spatial Ring after battle.',
  pillReplication:
    'Each point of <n>Pill Replication</n> returns a randomly selected <n>Pill</n> used during combat to your Spatial Ring afterward.',
  overcrit: '',
  overcritCapBonus: '',
  temphp: '',
};

// Combat stats that are displayed as percentages in tooltips and UI.
// `protection` is deliberately absent: it is a raw value fed through
// calculateProtectionDR (sqrt scaling), so rendering it as a percentage told
// the player 30 protection was 30% damage reduction when it is really ~15%.
export const percentageCombatStats = new Set<CombatStatistic>([
  'artefactCritChance',
  'critchance',
  'critmultiplier',
  'dr',
  'barrierDR',
  'barrierDegenReduction',
  'lifesteal',
  'barrierMitigation',
  'resistance',
  'itemEffectiveness',
  'vulnerability',
  'weakness',
  'overheal',
  'vitalOverheal',
  'barrierBleed',
  'overcrit',
  'overcritCapBonus',
  'fistBoost',
  'blossomBoost',
  'weaponBoost',
  'cloudBoost',
  'bloodBoost',
  'celestialBoost',
  'noneBoost',
  'damageBoost',
  'healingBoost',
  'barrierBoost',
  'temphpBoost',
  'temphpDecayReduction',
  'fistResistance',
  'blossomResistance',
  'weaponResistance',
  'cloudResistance',
  'bloodResistance',
  'celestialResistance',
  'excessDropletsCost',
  'excessDropletsBarrierCost',
  'dropletBoost',
  'openerBoost',
  'finisherBoost',
]);

// Stats whose sources multiply together rather than add.
// Each source applies as (1 - value/100)^scaleFactor to a running multiplier.
// The final value is converted back to a percentage: (1 - multiplier) * 100.
export const multiplicativePercentStats = new Set<CombatStatistic>(['weakness', 'dr', 'barrierDR']);

export function getPercentStackMultiplier(percent: number, stacks: number): number {
  return Math.pow(Math.max(0, 1 - percent / 100), stacks);
}

// Combat percentage stats that represent a cost or threshold rather than a
// signed bonus, so they render without a '+' prefix. The buff only ever
// grants the ability to pay this cost, so framing the value as a positive
// bonus (e.g. '+33% Excess Droplet Health Cost') implies the player can
// always burn health that way.
export const unsignedCombatStats = new Set<CombatStatistic>([
  'excessDropletsCost',
  'excessDropletsBarrierCost',
]);

// Crafting stats that are displayed as percentages in tooltips and UI.
export const percentageCraftingStats = new Set<CraftingStatistic>([
  'production',
  'cauldronBoost',
  'flameBoost',
  'refinementCritChance',
  'critchance',
  'critmultiplier',
  'overcrit',
  'overcritCapBonus',
  'resistance',
  'itemEffectiveness',
  'successChanceBonus',
  'qiCostReduction',
  'qiCostPenalty',
  'stabilityCostReduction',
  'stabilityCostPenalty',
  'completionBoost',
  'perfectionBoost',
  'stabilityBoost',
  'qiBoost',
]);

// Cost stats are percentages measured from zero.
export const craftingCostReductionStats = new Set<CraftingStatistic>([
  'qiCostReduction',
  'stabilityCostReduction',
]);
export const craftingCostPenaltyStats = new Set<CraftingStatistic>([
  'qiCostPenalty',
  'stabilityCostPenalty',
]);
export const unsignedCraftingStats = new Set<CraftingStatistic>();
export const lowerIsBetterCraftingStats = new Set<CraftingStatistic>([
  'qiCostPenalty',
  'stabilityCostPenalty',
  'poolCostFlat',
]);

// successChanceBonus is stored as a fraction (0.05 = 5%); other percentage
// crafting stats store the integer percent directly.
export const fractionalCraftingStats = new Set<CraftingStatistic>(['successChanceBonus']);

// Uncommon stats that need auxiliary tooltips when they appear on buffs
// These descriptions only show as aux tooltips in buff tooltips, not in the stats dialog
export const uncommonStatTooltips: Partial<{ [key in CombatStatistic]: string }> = {
  critchance: combatStatToDescription.critchance,
  critmultiplier:
    '<n>Crit Multiplier</n> increases the damage, healing, and barrier gained when a critical effect triggers.',
  damageBoost: '<n>Damage Boost</n> modifies all non-true damage dealt by a percentage.',
  healingBoost:
    '<n>Healing Boost</n> modifies healing received by a percentage, except healing based on <n>Max Health</n>.',
  barrierBoost: '<n>Barrier Boost</n> modifies all barrier gained by a percentage.',
  temphpBoost:
    '<n>Temporary Health Boost</n> modifies all temporary health gained by a percentage.',
  temphpDecayReduction:
    '<n>Temporary Health Decay Reduction</n> reduces the normal loss of temporary health before each technique by a percentage.',
  overheal:
    '<n>Bulwark Overheal</n> converts a percentage of healing beyond your maximum health into barrier.',
  vitalOverheal:
    '<n>Vital Overheal</n> converts a percentage of healing beyond your maximum health into temporary health.',
  protection:
    '<n>Protection</n> reduces damage taken to your health with diminishing returns. Does not affect damage taken to your barrier.',
  weakness: '<n>Weakness</n> reduces your power. Multiple sources multiply together.',
  vulnerability:
    '<n>Vulnerability</n> increases damage taken to your <n>health</n>. Does not affect damage taken to your barrier. Multiple sources add together.',
  barrierBleed:
    '<n>Barrier Bleed</n> causes a percentage of any damage to bypass your barrier and strike your health directly.',
  barrierBleedImmunity: 'Prevents Barrier Bleed while active.',
  formationPartRecovery:
    'Each point of <n>Formation Part Recovery</n> returns a <n>Formation Part</n> used in combat back to your Spatial Ring after battle.',
  pillReplication:
    'Each point of <n>Pill Replication</n> returns a randomly selected <n>Pill</n> used during combat to your Spatial Ring afterward.',
  overcritCapBonus:
    '<n>Overcrit Cap Bonus</n> raises the chaining cap above <num>90%</num>, up to <num>99%</num>. Overcrit above 90% still converts to Crit Multiplier.',
  overcrit:
    '<n>Overcrit</n> allows critical hits to chain up to <n>9</n> additional times. Your crit chance is multiplied by your overcrit percentage after each chain. Overcrit has a base cap of <n>90%</n> for the chain. Overcrit above 90% converts to bonus crit multiplier at a <num>1:2.5</num> ratio.',
  dr: '<n>Damage Resistance</n> reduces damage taken to your health. Multiple sources multiply together. Does not affect damage taken to your barrier.',
  barrierDR:
    '<n>Barrier Resistance</n> reduces damage taken to your barrier. Multiple sources multiply together. Does not affect damage taken to your health.',
  excessDropletsCost:
    '<n>Excess Droplet Cost (Health)</n> lets droplet techniques be used even when you lack enough <n>Qi Droplets</n>. Each missing droplet instead costs this percentage of your <n>Max Health</n>, dealt as <name>True Damage</name>.<br/><br/>This can replace up to <num>3</num> droplets for one technique per round.',
  excessDropletsBarrierCost:
    '<n>Excess Droplet Cost (Barrier)</n> lets droplet techniques be used even when you lack enough <n>Qi Droplets</n>. Each missing droplet adds barrier debt equal to this percentage of your <n>Max Barrier</n>. Barrier you generate repays the debt, and you cannot generate new droplets using this until it is fully repaid.<br/><br/>This can replace up to <num>3</num> droplets per technique.',
  dropletBoost:
    '<n>Droplet Boost</n> increases the power of techniques that cost <n>Qi Droplets</n>.',
  dropletCostReduction:
    '<n>Droplet Cost Reduction</n> reduces the <n>Qi Droplet</n> cost of techniques, to a minimum of <num>1</num>.',
  openerBoost: '<n>Opener Boost</n> increases the power of the first technique in a stance.',
  finisherBoost: '<n>Finisher Boost</n> increases the power of the last technique in a stance.',
};

export const craftingStatToName: { [key in CraftingStatistic]: string } = {
  maxpool: 'Max Qi Pool',
  pool: 'Qi Pool',
  maxtoxicity: 'Max Toxicity',
  toxicity: 'Toxicity',
  control: 'Qi Control',
  intensity: 'Qi Intensity',
  critchance: 'Crit Chance',
  critmultiplier: 'Crit Multiplier',
  overcrit: 'Overcrit',
  overcritCapBonus: 'Overcrit Cap Bonus',
  stabilityCostReduction: 'Stability Cost Reduction',
  stabilityCostPenalty: 'Stability Cost Penalty',
  pillsPerRound: 'Pills Per Action',
  pillReplication: 'Pill Replication',
  production: 'Production',
  refinementCritChance: 'Refinement Crit Chance',
  cauldronBoost: 'Cauldron Boost',
  flameBoost: 'Flame Boost',
  extraFlameSlots: 'Extra Flame Slots',
  resistance: 'Toxicity Resistance',
  qiCostReduction: 'Qi Cost Reduction',
  qiCostPenalty: 'Qi Cost Penalty',
  successChanceBonus: 'Action Success Chance',
  itemEffectiveness: 'Item Effectiveness',
  poolCostFlat: 'Flat Qi Pool Cost',
  completionBoost: 'Completion Boost',
  perfectionBoost: 'Perfection Boost',
  stabilityBoost: 'Stability Boost',
  qiBoost: 'Qi Boost',
};

export const craftingStatToDescription: { [key in CraftingStatistic]: string } = {
  maxtoxicity:
    'The quantity of pills you can take before your body becomes unable to digest any more.',
  toxicity: '',
  critchance:
    'Your chance to get a critical effect on increasing perfection or completion. Crit chance over <num>100%</num> converts to bonus crit multiplier at a <num>1:1.5</num> ratio.',
  maxpool:
    'The amount of <b>Qi</b> you have available during crafting to spend on crafting actions.',
  pool: '',
  control:
    'The <b>perfection</b> your refinement actions impart during crafting, making it easier to perfect a recipe.',
  intensity:
    'The <b>completion</b> your fusion actions impart during crafting, making it easier to complete a recipe.',
  stabilityCostReduction: '',
  stabilityCostPenalty: '',
  pillsPerRound: '',
  production: 'Increases the output of recipes that produce multiple items by this percentage.',
  refinementCritChance: 'Additional critical hit chance for refinement actions.',
  cauldronBoost: 'Increases the stats provided by your cauldron by this percentage.',
  flameBoost: 'Increases the stats provided by your flame by this percentage.',
  extraFlameSlots: 'Increases the number of flames you can equip.',
  pillReplication:
    'Each point of <n>Pill Replication</n> returns a randomly selected <n>Pill</n> used during crafting to your Spatial Ring afterward.',
  resistance:
    'Your resistance to the effects of pill toxicity, increasing the number of pills you can digest.',
  qiCostReduction: '',
  qiCostPenalty: '',
  critmultiplier: 'The effectiveness of your critical actions.',
  overcrit: '',
  overcritCapBonus: '',
  successChanceBonus: '',
  itemEffectiveness: 'The effectiveness of your pills and reagents.',
  poolCostFlat: '',
  completionBoost: '',
  perfectionBoost: '',
  stabilityBoost: '',
  qiBoost: '',
};

// Uncommon crafting stats that need auxiliary tooltips when they appear on
// buffs or breakthroughs. These descriptions are intentionally absent from
// craftingStatToDescription so the stats do not show in the statistics screen.
export const uncommonCraftingStatTooltips: Partial<{ [key in CraftingStatistic]: string }> = {
  critchance: craftingStatToDescription.critchance,
  critmultiplier: craftingStatToDescription.critmultiplier,
  production: 'Increases the output of recipes that produce multiple items by a percentage.',
  pillReplication: craftingStatToDescription.pillReplication,
  refinementCritChance: 'Increases the critical hit chance of refinement actions.',
  cauldronBoost: 'Increases the stats provided by your cauldron by a percentage.',
  flameBoost: 'Increases the stats provided by your flame by a percentage.',
  qiCostReduction:
    '<n>Qi Cost Reduction</n> reduces the qi cost of crafting actions. Multiple sources multiply together.',
  qiCostPenalty:
    '<n>Qi Cost Penalty</n> increases the qi cost of crafting actions. Multiple sources multiply together.',
  stabilityCostReduction:
    '<n>Stability Cost Reduction</n> reduces the stability cost of crafting actions. Multiple sources multiply together.',
  stabilityCostPenalty:
    '<n>Stability Cost Penalty</n> increases the stability cost of crafting actions. Multiple sources multiply together.',
  overcritCapBonus:
    '<n>Overcrit Cap Bonus</n> raises the chaining cap above <num>90%</num>, up to <num>99%</num>. Overcrit above 90% still converts to Crit Multiplier.',
  overcrit:
    '<n>Overcrit</n> allows critical hits on perfection and completion to chain up to <n>9</n> additional times. Your crit chance is multiplied by your overcrit percentage after each chain. Overcrit has a base cap of <n>90%</n> for the chain. Overcrit above 90% converts to bonus crit multiplier at a <num>1:2.5</num> ratio.',
  completionBoost: '<n>Completion Boost</n> increases completion gains by a percentage.',
  perfectionBoost: '<n>Perfection Boost</n> increases perfection gains by a percentage.',
  stabilityBoost: '<n>Stability Boost</n> increases stability restoration by a percentage.',
  qiBoost: '<n>Qi Boost</n> increases qi pool restoration by a percentage.',
};

export const socialStatToName: { [key in SocialStatistic]: string } = {
  charisma: 'Charisma',
  lifespan: 'Lifespan',
  age: 'Age',
  battlesense: 'Battle Sense',
  craftskill: 'Craft Skill',
  artefactslots: 'Artefact Slots',
  talismanslots: 'Talisman Slots',
  condenseEfficiency: 'Condensation Efficiency',
  pillsPerRound: 'Items Per Round',
  pillReplication: 'Pill Replication',
};

export const socialStatToDescription: { [key in SocialStatistic]: string } = {
  charisma:
    'Your presence and physical attractiveness. Affects prices in shops, companion aid strength, dual cultivation satisfaction gains, and the number of companions you can keep active.',
  lifespan: 'The maximum age you can live to. If your age increases beyond your lifespan, you die.',
  age: 'Your current age. If your age increases beyond your lifespan, you die.',
  battlesense:
    'Your experience in combat. Affects the number of Stances you have available to set, and your <b>Power</b> bonus each time you change stances in combat. Defeating an enemy for the first time grants <num>1</num> Battle Sense.',
  craftskill:
    'Your experience at crafting. Grants a bonus to your base <b>Qi Control</b> and <b>Qi Intensity</b>. Additionally, every <num>200</num> craft skill gain an additional <b>Crafting Loadout Slot</b>.',
  artefactslots: 'The number of Artefacts you can equip.',
  talismanslots: 'The number of Talismans you can equip.',
  condenseEfficiency: 'Your efficiency at converting <b>Qi</b> into <b>Qi Droplets</b>.',
  pillsPerRound:
    'The number of items (such as pills and concoctions) that can be used per round of combat or per crafting action.',
  pillReplication:
    'The number of randomly selected pills used in combat or during crafting that are returned to you afterward.',
};

export const physicalStatToName: { [key in PhysicalStatistic]: string } = {
  flesh: 'Flesh',
  digestion: 'Insight',
  muscles: 'Muscles',
  dantian: 'Dantian',
  meridians: 'Meridians',
  eyes: 'Eyes',
};

export const physicalStatToDescription: { [key in PhysicalStatistic]: string } = {
  flesh:
    'Your ability to withstand damage. Affects <b>Max Health</b>, <b>Barrier Effectiveness</b>, and crafting <b>Max Qi Pool</b>.',
  digestion:
    'Your ability to handle the effects of alchemical creations. Affects your <b>Toxicity Handling</b> (<b>Toxicity Resistance</b>) and <b>Item Effectiveness</b>.',
  muscles:
    'Your ability to use your body to project force. Affects your crafting <b>Qi Intensity</b> and combat <b>Power</b>.',
  dantian:
    'Your ability to store and channel Qi. Affects your combat <b>Max Barrier</b>, crafting <b>Max Qi Pool</b>, <b>Qi Absorption</b>, and <b>Technique Mastery Points</b>.',
  meridians:
    'Your ability to control Qi. Affects crafting <b>Qi Control</b>, combat <b>Artefact Power</b>, and initial combat <b>Barrier</b>.',
  eyes: 'Your ability to perceive the fine details in the world around you. Affects <b>Critical Chance</b> and <b>Critical Multiplier</b>.',
};

export const statToName: Record<PhysicalStatistic | SocialStatistic, string> = {
  ...socialStatToName,
  ...physicalStatToName,
};

export const reputationDescription =
  'Reputation affects a factions attitude towards you. High reputation reduces prices, unlocks quests, and allows the purchase of valuable items.';

export const reputationPerTier = 5;

export const reputationTiers = [
  'neutral',
  'friendly',
  'respected',
  'honoured',
  'revered',
  'exalted',
] as const;
export type ReputationTier = (typeof reputationTiers)[number];

export const reputationTierToReputation: Record<ReputationTier, number> = {
  neutral: 0,
  friendly: reputationPerTier,
  respected: reputationPerTier * 2,
  honoured: reputationPerTier * 3,
  revered: reputationPerTier * 4,
  exalted: reputationPerTier * 5,
};

export const reputationTierToName: Record<ReputationTier, string> = {
  neutral: 'Neutral (-)',
  friendly: 'Friendly (I)',
  respected: 'Respected (II)',
  honoured: 'Honoured (III)',
  revered: 'Revered (IV)',
  exalted: 'Exalted (V)',
};

export const reputationTierToNameOnly: Record<ReputationTier, string> = {
  neutral: 'Neutral',
  friendly: 'Friendly',
  respected: 'Respected',
  honoured: 'Honoured',
  revered: 'Revered',
  exalted: 'Exalted',
};

export interface Scaling {
  value: number;
  /** When false, this stat remains active but is omitted from buff tooltips. */
  tooltipCondition?: string;
  stat:
    | PhysicalStatistic
    | SocialStatistic
    | CombatStatistic
    | CraftingStatistic
    | TechniqueElement
    | undefined; // A stat to scale off. Normally 'power' or undefined for most use cases
  scaling?: 'stacks' | 'consumed' | string; // A variable to be multiplied onto the result. Usually used with a buff name
  eqn?: string; // An expression (e.g. sunlight * 0.2) to be MULTIPLIED onto the result
  // When true, the eqn is INCLUDED in tooltip display. Default is to strip the
  // eqn so the shown amount is the base (value * stat) rather than the current
  // state-scaled value, which is often 0 outside combat.
  keepEqnForTooltip?: boolean;
  additiveEqn?: string; // An equation for values to be ADDED to the result
  customScaling?: {
    // A custom scaling multiplier to be MULTIPLIED onto the result. Normally used for something like '30% more per {BUFF}'. { multiplier: 0.3, scaling: BUFF.name }
    multiplier: number;
    scaling: 'stacks' | 'consumed' | string;
    upgradeKey?: string;
  };
  /** Multiplies the amount without repeating the effect. Supports stepped stack thresholds. */
  multiplier?: Scaling;
  max?: Scaling;
  scalingMax?: Scaling; // Like max, but ONLY applied to the resolved value of `scaling` (the multiplier from a buff/variable) before it is multiplied onto the result.
  divideByStanceLength?: boolean;
  multiplyByStanceLength?: boolean;
  upgradeKey?: string;
  buff?: Buff;
  increment?: number; // For hits scaling: each subsequent hit costs this much more of the scaling buff. e.g., first hit at 10, next at 15, then 20, etc.
  cantUpgrade?: boolean;
  isItem?: boolean; // When true, the result is additionally multiplied by (1 + itemEffectiveness * 0.01). Set on pills, concoctions, and formation parts.
  /** Round the final scaled result to a whole number. */
  roundToInteger?: boolean;
  /** Opt in to the source room bonus carried by the character buff. */
  scalesWithRoomEffectiveness?: boolean;
  /** When true, the result is additionally scaled by the Charisma multiplier in scope. */
  scalesWithCharisma?: boolean;
  /** Value that Charisma scales away from. Defaults to 0; inverse percentages use 100. */
  charismaScalingPivot?: number;
  /**
   * Snapshot of `value` taken before a harmony upgrade mutated it. Lets the
   * tooltip reveal the base value alongside the upgrade bonus (X (+Y) format).
   * Populated by `applyUpgradeWalk`; never set by authored data.
   */
  baseValue?: number;
}
