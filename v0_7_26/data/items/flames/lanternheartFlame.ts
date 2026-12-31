import type { CraftingBuff, FlameItem } from '../../../types';
import icon from '../../../assets/item/flame/lanternheartFlame.png';
import { getCraftingEquipmentStats } from '../../../util/bonusPoolPerRealm';
import { currentConditionKey } from '../../../util/craftingRuleUtils';
import { flag } from '../../../util/flag';

export const kindledBrilliance: CraftingBuff = {
  name: 'Kindled Brilliance',
  icon,
  canStack: true,
  stacks: 1,
  stats: {
    critchance: { value: 3, stat: undefined, scaling: 'stacks' },
    overcrit: { value: 1, stat: undefined, scaling: 'stacks' },
  },
  effects: [],
  displayLocation: 'avatar',
};

export const kindledBrillianceIV: CraftingBuff = {
  ...kindledBrilliance,
  stats: {
    ...kindledBrilliance.stats,
    critchance: { value: 4, stat: undefined, scaling: 'stacks' },
  },
};

export const kindledBrillianceV: CraftingBuff = {
  ...kindledBrillianceIV,
  stats: {
    ...kindledBrillianceIV.stats,
    critmultiplier: {
      value: 2,
      stat: undefined,
      scaling: 'stacks',
    },
  },
};

export const kindledBrillianceVI: CraftingBuff = {
  ...kindledBrillianceV,
  stats: {
    ...kindledBrillianceV.stats,
    critmultiplier: {
      value: 4,
      stat: undefined,
      scaling: 'stacks',
    },
  },
};

const makeLanternheartKindling = (brilliance: CraftingBuff): CraftingBuff => ({
  name: 'Lanternheart Flame',
  icon,
  canStack: false,
  stacks: 1,
  stats: {},
  effects: [],
  displayLocation: 'none',
  tooltip:
    'After using a refine action while the craft is <name>Harmonious</name>, gain {refine.[0].stacks} of {refine.[0].buff}. While <name>Brilliant</name>, gain {refine.[1].stacks} instead.',
  onRefine: [
    {
      kind: 'createBuff',
      buff: brilliance,
      stacks: { value: 1, stat: undefined },
      condition: { kind: 'condition', condition: flag(currentConditionKey('positive')) },
    },
    {
      kind: 'createBuff',
      buff: brilliance,
      stacks: { value: 3, stat: undefined },
      condition: { kind: 'condition', condition: flag(currentConditionKey('veryPositive')) },
    },
  ],
});

export const lanternheartKindling = makeLanternheartKindling(kindledBrilliance);

export const lanternheartFlame: FlameItem = {
  kind: 'flame',
  name: 'Lanternheart Flame',
  icon,
  description:
    'A strange flame that seems to bend reality around it. It flickers with an almost-living hypnotic pattern, shadowy patches just barely visible in its depths. The search for crafting flames has long driven cultivators to all corners of the world, seeking out even the faintest flickers of their presence in the hope of finding a new one that can bring wonders to life. The exact mechanism that creates crafting flames is unknown, but it must still be ongoing as new flames are discovered every century.',
  stacks: 1,
  rarity: 'incandescent',
  realm: 'qiCondensation',
  valueTier: 0,
  stats: getCraftingEquipmentStats(
    'qiCondensation',
    'Late',
    { pool: 0.7, control: 0.5, intensity: 0.3 },
    'flame',
  ),
  buffs: [{ buff: lanternheartKindling, buffStacks: { value: 1, stat: undefined } }],
};

export const lanternheartFlameIV: FlameItem = {
  ...lanternheartFlame,
  buffs: [
    {
      buff: makeLanternheartKindling(kindledBrillianceIV),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Lanternheart Flame (IV)',
  realm: 'coreFormation',
  upgradedFrom: lanternheartFlame,
  stats: getCraftingEquipmentStats(
    'coreFormation',
    'Late',
    { pool: 0.7, control: 0.5, intensity: 0.3 },
    'flame',
  ),
};

export const lanternheartFlameV: FlameItem = {
  ...lanternheartFlameIV,
  buffs: [
    {
      buff: makeLanternheartKindling(kindledBrillianceV),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Lanternheart Flame (V)',
  realm: 'pillarCreation',
  upgradedFrom: lanternheartFlameIV,
  stats: getCraftingEquipmentStats(
    'pillarCreation',
    'Late',
    { pool: 0.7, control: 0.5, intensity: 0.3 },
    'flame',
  ),
};

export const lanternheartFlameVI: FlameItem = {
  ...lanternheartFlameV,
  buffs: [
    {
      buff: makeLanternheartKindling(kindledBrillianceVI),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Lanternheart Flame (VI)',
  realm: 'lifeFlourishing',
  upgradedFrom: lanternheartFlameV,
  stats: getCraftingEquipmentStats(
    'lifeFlourishing',
    'Late',
    { pool: 0.7, control: 0.5, intensity: 0.3 },
    'flame',
  ),
};

export const lanternheartFlames = [
  lanternheartFlame,
  lanternheartFlameIV,
  lanternheartFlameV,
  lanternheartFlameVI,
];
