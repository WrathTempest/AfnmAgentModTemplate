import type { Background, Scaling } from 'afnm-types';
import { customOrphanDestiny } from './customDestiny';

export const CUSTOM_ORPHAN_DISABLE_PROTECTION_FLAG =
  'custom_orphan_background.disable_protection';
export const CUSTOM_ORPHAN_COMBAT_SPRITE_SCALE_FLAG =
  'custom_orphan_background.combat_sprite_scale';
export const CUSTOM_ORPHAN_ITEM_GAIN_MULTIPLIER_FLAG =
  'custom_orphan_background.item_gain_multiplier';
export const CUSTOM_ORPHAN_FREE_CRAFTING_FLAG =
  'custom_orphan_background.free_crafting';
export const CUSTOM_ORPHAN_REPUTATION_MULTIPLIER_FLAG =
  'custom_orphan_background.reputation_multiplier';
export const CUSTOM_ORPHAN_SEGMENTED_HEALTH_FLAG =
  'custom_orphan_background.segmented_health';

// AFNM 0.7.26 adds these two combat-stat names. The locally installed
// afnm-types 0.7.23 declaration has the rest of this map but not these keys.
type CurrentRawStats = NonNullable<Background['rawStats']> & {
  lifeToBarrier: Scaling;
  barrierBleedImmunity: Scaling;
};

/**
 * Fully populated child-background example. Replace the sample values and the
 * empty grant lists before shipping. Names in `techniques` and
 * `craftingActions` must refer to content registered by the game or a mod.
 * Items and destinies should likewise be real, registered definitions.
 */
export const customOrphanBackground: Background = {
  // Required identity and player-facing text.
  name: 'Heavenly Demon Reborn',
  description:
    'Marked by a fate feared across the cultivation world, you were raised beyond the reach of the great sects. Hardship forged your body and sharpened your will. You now walk the demonic path on your own terms, gathering strength enough to make even the heavens take notice.',

  // Direct starting-stat additions. Each key is optional in the API; zeroes
  // are shown here so every supported physical/social stat is visible.
  physicalStats: {
    eyes: 15,
    meridians: 15,
    dantian: 15,
    muscles: 15,
    digestion: 15,
    flesh: 15,
  },
  socialStats: {
    lifespan: 999,
    charisma: 9999,
    battlesense: 15,
    craftskill: 15,
    artefactslots: 5,
    talismanslots: 5,
    condenseEfficiency: 100,
    pillReplication: 1,
  },

  // Multiplies Charisma-based effects. 1 is neutral; 1.1 is a 10% bonus.
  charismaMultiplier: 1.1,

  // All CombatStatistic and CraftingStatistic keys from v0_7_26/types/stat.ts.
  // In a Scaling entry, `value` is flat when `stat` is undefined; otherwise
  // `value` is multiplied by the named stat. Most entries are zero examples.
  // Shared names (such as resistance and critchance) cover both contexts.
  rawStats: {
    maxhp: { value: 1, stat: 'maxhp' }, // Combat: maximum health.
    maxbarrier: { value: 0.5, stat: 'maxbarrier' }, // Combat: maximum barrier.
    maxtoxicity: { value: 3, stat: 'maxtoxicity' }, // Combat/crafting: toxicity capacity.
    resistance: { value: 3, stat: 'resistance' }, // Combat/crafting: toxicity resistance.
    power: {
      value: 0.5,
      stat: 'power',
    },
    critchance: { value: 1, stat: 'critchance' }, // Combat/crafting: critical chance.
    defense: { value: 1, stat: 'power' }, // Combat: reduces damage reaching health.
    dr: { value: 25, stat: undefined }, // Combat: percentage damage resistance to health.
    barrierDegenReduction: { value: 20, stat: undefined }, // Combat: reduces barrier decay.
    lifesteal: { value: 15, stat: undefined }, // Combat: heals from damage dealt.
    qiDroplets: { value: 1, stat: 'qiDroplets' }, // Combat: current Qi Droplet resource.
    dropletCostReduction: { value: 50, stat: undefined }, // Combat: lowers droplet technique costs.
    formationPartRecovery: { value: 3, stat: undefined }, // Combat: recovers used formation parts.
    pillReplication: { value: 3, stat: undefined }, // Combat/crafting: returns used pills.
    barrierBleedImmunity: { value: 1, stat: undefined }, // Combat: blocks barrier bleed.

    maxpool: { value: 1, stat: 'maxpool' }, // Crafting: maximum Qi pool.
    // Crafting: `control` affects perfection; `intensity` affects completion.
    control: {
      value: 1,
      stat: 'control',
    },
    intensity: { value: 1, stat: 'intensity' },
    production: { value: 1, stat: 'production' }, // Crafting: increases multi-item recipe output.
    refinementCritChance: { value: 1, stat: 'refinementCritChance' }, // Crafting: extra refinement crit chance.
    cauldronBoost: { value: 1, stat: 'cauldronBoost' }, // Crafting: increases cauldron stats.
    flameBoost: { value: 1, stat: 'flameBoost' }, // Crafting: increases flame stats.
    extraFlameSlots: { value: 3, stat: undefined }, // Crafting: adds equipable flame slots.
    qiCostReduction: { value: 100, stat: undefined }, // Crafting: reduces action Qi costs.
    stabilityCostReduction: { value: 100, stat: undefined }, // Crafting: reduces stability costs.
    successChanceBonus: { value: 100, stat: undefined }, // Crafting: raises action success chance.
    completionBoost: { value: 100, stat: undefined }, // Crafting: increases completion gained.
    perfectionBoost: { value: 100, stat: undefined }, // Crafting: increases perfection gained.
    stabilityBoost: { value: 100, stat: undefined }, // Crafting: increases stability restored.
  } as CurrentRawStats,


  // Starting additions/rewards.
  spiritualRoot: 500,
  spiritStones: 500000,
  sectFavour: 50,

  // Leave these empty until you replace them with valid game definitions.
  // Background items are full Item objects, not ItemDesc values.
  items: [],
  // Destiny entries are Destiny objects; launch logic grants their names.
  destinies: [customOrphanDestiny],
  // These write numeric game flags during new-game creation.
  flags: [
    {
      flag: CUSTOM_ORPHAN_DISABLE_PROTECTION_FLAG,
      value: 1,
    },
    {
      flag: CUSTOM_ORPHAN_COMBAT_SPRITE_SCALE_FLAG,
      value: 1,
    },
    {
      flag: CUSTOM_ORPHAN_ITEM_GAIN_MULTIPLIER_FLAG,
      value: 1,
    },
    {
      flag: CUSTOM_ORPHAN_FREE_CRAFTING_FLAG,
      value: 1,
    },
    {
      flag: CUSTOM_ORPHAN_REPUTATION_MULTIPLIER_FLAG,
      value: 1,
    },
    {
      flag: CUSTOM_ORPHAN_SEGMENTED_HEALTH_FLAG,
      value: 1,
    },
  ],
  // These are registered technique names, not Technique objects.
  techniques: [],
  // These are registered crafting-action names, not action objects.
  craftingActions: [],
};
