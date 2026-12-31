import {
  CraftingBuff,
  CraftingBuffEffect,
  CraftingTechniqueCondition,
  FlameItem,
} from '../../../types';
import { getCraftingEquipmentStats } from '../../../util/bonusPoolPerRealm';

// TODO: replace placeholder asset with bespoke Azure Depths flame art
import icon from '../../../assets/item/flame/FlameoftheAzureDepthsVI.png';

const DESCRIPTION =
  'A flame graciously donated to the tournaments of Shen Henda by the Azure Dragon Sect. Pulled from the ever-burning core of their namesake, it can serve as an eternal source of power in crafting if fed qi. Though in theory this can be done directly, in practise most crafters do such by the discharge remaining when using their techniques.';

/**
 * Banks Qi into `charge`, then converts every whole 1% of Max Qi Pool sitting
 * there into a point of `stored`.
 *
 * `perStored` is how many percent of Max Qi Pool this source has to move to
 * bank one stored Qi: 1 for Qi the crafter spends, more for Qi they restore.
 * Both sources feed the SAME `charge`, so a remainder left by a spend can be
 * topped over the line by a later restore rather than each source rounding away
 * its own tail.
 *
 * `charge` is held in Qi rather than in percent because an action's cost is a
 * whole number, which keeps the running total exact.
 */
const bankQi = (perStored: number): CraftingBuffEffect[] => [
  {
    kind: 'setState',
    key: 'charge',
    mode: 'add',
    value: { value: 1, stat: undefined, eqn: `amount / ${perStored}` },
  },
  {
    kind: 'setState',
    key: 'stored',
    mode: 'add',
    value: { value: 1, stat: undefined, eqn: 'floor(charge * 100 / maxpool)' },
  },
  // Written as the remainder rather than subtracted: a 'set' leaves a number
  // smaller than one stored Qi's worth, which evaluateScaling keeps to two
  // decimals, where subtracting the converted amount would floor a double-digit
  // drain and quietly hand back the difference.
  {
    kind: 'setState',
    key: 'charge',
    mode: 'set',
    value: {
      value: 1,
      stat: undefined,
      eqn: 'charge - floor(charge * 100 / maxpool) * maxpool / 100',
    },
  },
];

/** What each tier adds on top of the one below it. */
interface AzureTier {
  name: string;
  /** From V: the per-action drain is skipped while the craft is holding steady. */
  temper?: boolean;
  /** From VI: Qi restored banks as well as Qi spent, at half rate. */
  backdraft?: boolean;
}

/** Percent of Max Qi Pool that must move to bank one stored Qi, per source. */
const SPEND_PERCENT = 1;
const RESTORE_PERCENT = 3;

/** Below this share of max stability the store bleeds; at or above it, it holds. */
const TEMPER_STABILITY = 50;

const buildTooltip = ({ temper, backdraft }: AzureTier): string =>
  [
    `For every <num>${SPEND_PERCENT}%</num> of your <name>Max Qi Pool</name> you spend, store <num>1</num> Qi.`,
    ...(backdraft
      ? [
          `For every <num>${RESTORE_PERCENT}%</num> of your <name>Max Qi Pool</name> you restore, store <num>1</num> Qi.`,
        ]
      : []),
    temper
      ? `Lose <num>1</num> stored Qi after each action, unless stability is at or above <num>${TEMPER_STABILITY}%</num>.`
      : 'Lose <num>1</num> stored Qi after each action.',
  ].join('<br/>');

/** Holds the store steady while the craft is at or above the stability mark. */
const temperCondition: CraftingTechniqueCondition = {
  kind: 'stability',
  percentage: TEMPER_STABILITY,
  mode: 'less',
};

const makeBuff = (tier: AzureTier): CraftingBuff => {
  const drain: CraftingBuffEffect = {
    // Written as a floored remainder rather than a plain -1 so the store can
    // never run negative and start draining Control and Intensity.
    kind: 'setState',
    key: 'stored',
    mode: 'set',
    value: { value: 1, stat: undefined, eqn: 'max(0, stored - 1)' },
  };
  if (tier.temper) {
    drain.condition = temperCondition;
  }

  const triggeredEffects: NonNullable<CraftingBuff['triggeredEffects']> = [
    { trigger: 'poolSpent', effects: bankQi(SPEND_PERCENT) },
  ];
  if (tier.backdraft) {
    triggeredEffects.push({ trigger: 'poolRestored', effects: bankQi(RESTORE_PERCENT) });
  }

  return {
    name: tier.name,
    icon,
    // The flame's strength lives in `stored`, not in stacks, so it never stacks.
    canStack: false,
    stats: {
      control: {
        value: 0.01,
        stat: 'control',
        scaling: 'stored',
      },
      intensity: {
        value: 0.01,
        stat: 'intensity',
        scaling: 'stored',
      },
    },
    statsTooltip:
      'Qi Control: {control} per stored Qi.<br/>Qi Intensity: {intensity} per stored Qi.',
    tooltip: buildTooltip(tier),
    // Only `stored` is surfaced. `charge` is bookkeeping for the sub-1% remainder
    // and carries no decision for the player, so it stays internal.
    stateTooltip: '<num>{stored}</num> Qi stored.',
    initialState: { stored: '0', charge: '0' },
    effects: [drain],
    triggeredEffects,
    stacks: 1,
    displayLocation: 'none',
  };
};

export const flameOfTheAzureDepthsIV: FlameItem = {
  kind: 'flame',
  buffs: [
    {
      buff: makeBuff({ name: 'Flame of the Azure Depths (IV)' }),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  stats: getCraftingEquipmentStats(
    'coreFormation',
    'Late',
    { pool: 0.6, control: 0.6, intensity: 0.6 },
    'flame',
  ),
  name: 'Flame of the Azure Depths (IV)',
  description: DESCRIPTION,
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'coreFormation',
  autoFavoriteOnAcquire: true,
};

export const flameOfTheAzureDepthsV: FlameItem = {
  kind: 'flame',
  buffs: [
    {
      buff: makeBuff({ name: 'Flame of the Azure Depths (V)', temper: true }),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  stats: getCraftingEquipmentStats(
    'pillarCreation',
    'Late',
    { pool: 0.6, control: 0.6, intensity: 0.6 },
    'flame',
  ),
  name: 'Flame of the Azure Depths (V)',
  description: DESCRIPTION,
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
  upgradedFrom: flameOfTheAzureDepthsIV,
};

export const flameOfTheAzureDepthsVI: FlameItem = {
  kind: 'flame',
  buffs: [
    {
      buff: makeBuff({
        name: 'Flame of the Azure Depths (VI)',
        temper: true,
        backdraft: true,
      }),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  stats: getCraftingEquipmentStats(
    'lifeFlourishing',
    'Late',
    { pool: 0.6, control: 0.6, intensity: 0.6 },
    'flame',
  ),
  name: 'Flame of the Azure Depths (VI)',
  description: DESCRIPTION,
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  upgradedFrom: flameOfTheAzureDepthsV,
};

export const flamesOfTheAzureDepths = [
  flameOfTheAzureDepthsIV,
  flameOfTheAzureDepthsV,
  flameOfTheAzureDepthsVI,
];
