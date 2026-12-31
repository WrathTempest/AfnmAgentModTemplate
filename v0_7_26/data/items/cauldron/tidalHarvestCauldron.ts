import { CraftingBuff } from '../../../types/craftingBuff';
import { CauldronItem } from '../../../types/item';
import { getCraftingEquipmentStats } from '../../../util/bonusPoolPerRealm';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import icon from '../../../assets/item/cauldron/tidalHarvestCauldron.png';
import surgeIcon from '../../../assets/item/cauldron/tidalHarvestCauldron.png';

// ── Tier III (Qi Condensation) ────────────────────────────────────────────────

const tidalPressureIII: CraftingBuff = {
  name: 'Tidal Pressure',
  icon: surgeIcon,
  canStack: true,
  stats: {
    control: { value: 0.08, stat: 'control', scaling: 'stacks' },
    intensity: { value: 0.08, stat: 'intensity', scaling: 'stacks' },
  },
  effects: [],
  onFusion: [],
  onRefine: [],
  onStabilize: [{ kind: 'negate' }],
  stacks: 1,
  displayLocation: 'none',
};

const tidalCurrentIII: CraftingBuff = {
  name: 'Tidal Current',
  icon,
  canStack: false,
  stats: undefined,
  effects: [],
  onFusion: [],
  onRefine: [
    {
      kind: 'createBuff',
      buff: tidalPressureIII,
      stacks: { value: 1, stat: undefined },
    },
  ],
  stacks: 1,
  displayLocation: 'none',
};

export const tidalHarvestCauldronIII: CauldronItem = {
  kind: 'cauldron',
  stats: getCraftingEquipmentStats(
    'qiCondensation',
    'Late',
    { pool: 0.1, control: 0.2, intensity: 0.25 },
    'cauldron',
  ),
  buffs: [{ buff: tidalCurrentIII, buffStacks: { value: 1, stat: undefined } }],
  name: 'Tide Harvest Cauldron',
  description:
    "Left at a camp on the edge of a stream in the Shanlu Foothills, fire cold, provisions long rotted. The carry-lock was still engaged when it was found, two formation rings cycling along the rim with no one tending them. A water-damaged cultivation log in the debris described the outer ring's behavior in cramped notation. The last line read: catch it on the way up or the way down. The person who wrote that never came back. Continued refinement seems possible.",
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'qiCondensation',
};

// ── Tier IV (Core Formation) ──────────────────────────────────────────────────

const tidalPressureIV: CraftingBuff = {
  name: 'Tidal Pressure',
  icon: surgeIcon,
  canStack: true,
  stats: {
    control: { value: 0.1, stat: 'control', scaling: 'stacks', upgradeKey: 'tidalPressure' },
    intensity: { value: 0.1, stat: 'intensity', scaling: 'stacks', upgradeKey: 'tidalPressure' },
  },
  effects: [],
  onFusion: [],
  onRefine: [],
  onStabilize: [
    { kind: 'stability', amount: { value: 1, stat: undefined, scaling: 'Tidal Pressure' } },
    { kind: 'negate' },
  ],
  stacks: 1,
  displayLocation: 'none',
};

const tidalCurrentIV: CraftingBuff = {
  name: 'Tidal Current',
  icon,
  canStack: false,
  stats: undefined,
  effects: [],
  onFusion: [],
  onRefine: [
    {
      kind: 'createBuff',
      buff: tidalPressureIV,
      stacks: { value: 1, stat: undefined },
    },
  ],
  stacks: 1,
  displayLocation: 'none',
};

export const tidalHarvestCauldronIV: CauldronItem = {
  kind: 'cauldron',
  stats: getCraftingEquipmentStats(
    'coreFormation',
    'Late',
    { pool: 0.1, control: 0.25, intensity: 0.3 },
    'cauldron',
  ),
  buffs: [{ buff: tidalCurrentIV, buffStacks: { value: 1, stat: undefined } }],
  name: 'Tide Harvest Cauldron (IV)',
  description:
    "The two-ring formation built into this cauldron appears in the travelling records of several crafters who worked the Shanlu region before Shen Henda's walls went up. Most mention only the sound it makes while running. One account goes further: a crafter who dismantled a piece to understand it wrote that the two rings were not independent systems. They were one structure, running in opposite directions at once. Continued refinement seems possible.",
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'coreFormation',
  upgradedFrom: tidalHarvestCauldronIII,
  minimumPotential: 5,
  upgradeHarmonies: {
    forge: harmonyStatUpgrade('stats_intensity', 'Qi Intensity'),
    alchemical: harmonyStatUpgrade('stats_control', 'Qi Control'),
    resonance: harmonyStatUpgrade('stats_maxpool', 'Max Qi Pool'),
    eccentricDecree: harmonyStatUpgrade('tidalPressure', 'Tidal Pressure', {
        tooltip:
          "Increase <name>Tidal Pressure</name>'s <name>Qi Control</name> and <name>Qi Intensity</name> per stack by <num>{change}%</num>",
      }),
  },
};

// ── Tier V (Pillar Creation) ──────────────────────────────────────────────────

const tidalPressureV: CraftingBuff = {
  name: 'Tidal Pressure',
  icon: surgeIcon,
  canStack: true,
  stats: {
    control: { value: 0.12, stat: 'control', scaling: 'stacks', upgradeKey: 'tidalPressure' },
    intensity: { value: 0.12, stat: 'intensity', scaling: 'stacks', upgradeKey: 'tidalPressure' },
  },
  effects: [],
  onFusion: [],
  onRefine: [],
  onStabilize: [
    { kind: 'stability', amount: { value: 1, stat: undefined, scaling: 'Tidal Pressure' } },
    { kind: 'pool', amount: { value: 3, stat: undefined, scaling: 'Tidal Pressure' } },
    { kind: 'negate' },
  ],
  stacks: 1,
  displayLocation: 'none',
};

const tidalCurrentV: CraftingBuff = {
  name: 'Tidal Current',
  icon,
  canStack: false,
  stats: undefined,
  effects: [],
  onFusion: [],
  onRefine: [
    {
      kind: 'createBuff',
      buff: tidalPressureV,
      stacks: { value: 1, stat: undefined },
    },
  ],
  stacks: 1,
  displayLocation: 'none',
};

export const tidalHarvestCauldronV: CauldronItem = {
  kind: 'cauldron',
  stats: getCraftingEquipmentStats(
    'pillarCreation',
    'Late',
    { pool: 0.12, control: 0.28, intensity: 0.33 },
    'cauldron',
  ),
  buffs: [{ buff: tidalCurrentV, buffStacks: { value: 1, stat: undefined } }],
  name: 'Tide Harvest Cauldron (V)',
  description:
    'Work of this kind appears in pre-expansion estate inventories attributed to a tradition that treated timing as a material property, not a technique applied to material. Patience built into the formation itself, the way mass is built into iron. Crafters trained in this school counted the waiting as part of the work. The Shanlu Foothills pieces are among the last known examples of the style, and none of them came with instruction. Continued refinement seems possible.',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
  upgradedFrom: tidalHarvestCauldronIV,
  minimumPotential: 6,
  upgradeHarmonies: tidalHarvestCauldronIV.upgradeHarmonies,
};

// ── Tier VI (Life Flourishing) ────────────────────────────────────────────────

const tidalPressureVI: CraftingBuff = {
  name: 'Tidal Pressure',
  icon: surgeIcon,
  canStack: true,
  stats: {
    control: { value: 0.15, stat: 'control', scaling: 'stacks', upgradeKey: 'tidalPressure' },
    intensity: { value: 0.15, stat: 'intensity', scaling: 'stacks', upgradeKey: 'tidalPressure' },
  },
  effects: [],
  onFusion: [],
  onRefine: [],
  onStabilize: [
    { kind: 'stability', amount: { value: 1, stat: undefined, scaling: 'Tidal Pressure' } },
    { kind: 'pool', amount: { value: 3, stat: undefined, scaling: 'Tidal Pressure' } },
    { kind: 'perfection', amount: { value: 1, stat: 'control', scaling: 'Tidal Pressure' } },
    { kind: 'negate' },
  ],
  stacks: 1,
  displayLocation: 'none',
};

const tidalCurrentVI: CraftingBuff = {
  name: 'Tidal Current',
  icon,
  canStack: false,
  stats: undefined,
  effects: [],
  onFusion: [],
  onRefine: [
    {
      kind: 'createBuff',
      buff: tidalPressureVI,
      stacks: { value: 1, stat: undefined },
    },
  ],
  stacks: 1,
  displayLocation: 'none',
};

export const tidalHarvestCauldronVI: CauldronItem = {
  kind: 'cauldron',
  stats: getCraftingEquipmentStats(
    'lifeFlourishing',
    'Late',
    { pool: 0.15, control: 0.32, intensity: 0.37 },
    'cauldron',
  ),
  buffs: [{ buff: tidalCurrentVI, buffStacks: { value: 1, stat: undefined } }],
  name: 'Tide Harvest Cauldron (VI)',
  description:
    'At this refinement the formation operates as designed: the draw completes, the release follows, and the cycle runs without tending. Cauldrons of this construction surface rarely enough that each one found prompts the same question. The craft tradition behind them left no school, no lineage, no preserved method. Only the work, still running.',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  upgradedFrom: tidalHarvestCauldronV,
  minimumPotential: 7,
  upgradeHarmonies: tidalHarvestCauldronIV.upgradeHarmonies,
};

// ── Export ────────────────────────────────────────────────────────────────────

export const tidalHarvestCauldrons = [
  tidalHarvestCauldronIII,
  tidalHarvestCauldronIV,
  tidalHarvestCauldronV,
  tidalHarvestCauldronVI,
];
