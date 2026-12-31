import { CraftingBuff, FlameItem } from '../../../types';
import { getCraftingEquipmentStats } from '../../../util/bonusPoolPerRealm';
import iconRaging from '../../../assets/item/flame/flameOfDiscordance.png';
import icon from '../../../assets/item/flame/flameOfDiscordanceCalm.png';

export const flameBuff: CraftingBuff = {
  name: 'Uncontrollable Flames',
  icon: iconRaging,
  canStack: false,
  stats: {},
  discordantConditions: 0.7,
  tooltip: `Crafting conditions are <name>Balanced</name> only <num>30%</num> of the time.`,
  effects: [],
  stacks: 1,
  displayLocation: 'none',
};

export const flameOfDiscordance: FlameItem = {
  kind: 'flame',
  buffs: [{ buff: flameBuff, buffStacks: { value: 1, stat: undefined } }],
  stats: {
    ...getCraftingEquipmentStats(
      'bodyForging',
      'Early',
      {
        pool: 2,
        control: 0.1,
        intensity: 0.5,
      },
      'flame',
    ),
    successChanceBonus: -0.2,
  },
  name: 'Flame of Discordance',
  description:
    "A highly unstable mass of flame energy that releases surging waves of energy in unpredictable patterns. This random nature causes many users to disregard it almost entirely as an untold number of herbs and materials have been burned to nothing or frozen in unbreakable ice due to it. It's great allure is the untapped energy that it renders unto anything it refines. If one were to truly be capable of controlling this flame, they would have a nearly unmatched asset in their crafting arsenal.",
  icon: icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'bodyForging',
  valueTier: 0,
};

export const flameOfDiscordanceII: FlameItem = {
  kind: 'flame',
  buffs: [{ buff: flameBuff, buffStacks: { value: 1, stat: undefined } }],
  stats: {
    ...getCraftingEquipmentStats(
      'meridianOpening',
      'Early',
      {
        pool: 2,
        control: 0.1,
        intensity: 0.5,
      },
      'flame',
    ),
    successChanceBonus: -0.2,
  },
  name: 'Flame of Discordance (II)',
  description:
    "A highly unstable mass of flame energy that releases surging waves of energy in unpredictable patterns. This random nature causes many users to disregard it almost entirely as an untold number of herbs and materials have been burned to nothing or frozen in unbreakable ice due to it. It's great allure is the untapped energy that it renders unto anything it refines. If one were to truly be capable of controlling this flame, they would have a nearly unmatched asset in their crafting arsenal.",
  icon: icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'meridianOpening',
  valueTier: 0,
  upgradedFrom: flameOfDiscordance,
};

export const flameOfDiscordanceIII: FlameItem = {
  kind: 'flame',
  buffs: [{ buff: flameBuff, buffStacks: { value: 1, stat: undefined } }],
  stats: {
    ...getCraftingEquipmentStats(
      'qiCondensation',
      'Early',
      {
        pool: 2,
        control: 0.1,
        intensity: 0.5,
      },
      'flame',
    ),
    successChanceBonus: -0.2,
  },
  name: 'Flame of Discordance (III)',
  description:
    "A highly unstable mass of flame energy that releases surging waves of energy in unpredictable patterns. This random nature causes many users to disregard it almost entirely as an untold number of herbs and materials have been burned to nothing or frozen in unbreakable ice due to it. It's great allure is the untapped energy that it renders unto anything it refines. If one were to truly be capable of controlling this flame, they would have a nearly unmatched asset in their crafting arsenal.",
  icon: icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'qiCondensation',
  valueTier: 0,
  upgradedFrom: flameOfDiscordanceII,
};

export const flameOfDiscordanceIV: FlameItem = {
  kind: 'flame',
  buffs: [{ buff: flameBuff, buffStacks: { value: 1, stat: undefined } }],
  stats: {
    ...getCraftingEquipmentStats(
      'coreFormation',
      'Early',
      {
        pool: 2,
        control: 0.1,
        intensity: 0.5,
      },
      'flame',
    ),
    successChanceBonus: -0.2,
  },
  name: 'Flame of Discordance (IV)',
  description:
    "A highly unstable mass of flame energy that releases surging waves of energy in unpredictable patterns. This random nature causes many users to disregard it almost entirely as an untold number of herbs and materials have been burned to nothing or frozen in unbreakable ice due to it. It's great allure is the untapped energy that it renders unto anything it refines. If one were to truly be capable of controlling this flame, they would have a nearly unmatched asset in their crafting arsenal.",
  icon: icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'coreFormation',
  valueTier: 0,
  upgradedFrom: flameOfDiscordanceIII,
};

export const flameOfDiscordanceV: FlameItem = {
  kind: 'flame',
  buffs: [{ buff: flameBuff, buffStacks: { value: 1, stat: undefined } }],
  stats: {
    ...getCraftingEquipmentStats(
      'pillarCreation',
      'Early',
      {
        pool: 2,
        control: 0.1,
        intensity: 0.5,
      },
      'flame',
    ),
    successChanceBonus: -0.2,
  },
  name: 'Flame of Discordance (V)',
  description:
    "A highly unstable mass of flame energy that releases surging waves of energy in unpredictable patterns. This random nature causes many users to disregard it almost entirely as an untold number of herbs and materials have been burned to nothing or frozen in unbreakable ice due to it. It's great allure is the untapped energy that it renders unto anything it refines. If one were to truly be capable of controlling this flame, they would have a nearly unmatched asset in their crafting arsenal.",
  icon: icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
  valueTier: 0,
  upgradedFrom: flameOfDiscordanceIV,
};

export const flameOfDiscordanceVI: FlameItem = {
  kind: 'flame',
  buffs: [{ buff: flameBuff, buffStacks: { value: 1, stat: undefined } }],
  stats: {
    ...getCraftingEquipmentStats(
      'lifeFlourishing',
      'Early',
      {
        pool: 2,
        control: 0.1,
        intensity: 0.5,
      },
      'flame',
    ),
    successChanceBonus: -0.2,
  },
  name: 'Flame of Discordance (VI)',
  description:
    "A highly unstable mass of flame energy that releases surging waves of energy in unpredictable patterns. This random nature causes many users to disregard it almost entirely as an untold number of herbs and materials have been burned to nothing or frozen in unbreakable ice due to it. It's great allure is the untapped energy that it renders unto anything it refines. If one were to truly be capable of controlling this flame, they would have a nearly unmatched asset in their crafting arsenal.",
  icon: icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  valueTier: 0,
  upgradedFrom: flameOfDiscordanceV,
};

export const flamesOfDiscordance = [
  flameOfDiscordance,
  flameOfDiscordanceII,
  flameOfDiscordanceIII,
  flameOfDiscordanceIV,
  flameOfDiscordanceV,
  flameOfDiscordanceVI,
];
