import { CauldronItem, CraftingBuff, Realm, realms } from '../../../types';
import { getCraftingEquipmentStats } from '../../../util/bonusPoolPerRealm';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import icon from '../../../assets/item/cauldron/ConvergingJadeCauldron.png';

export const convergingJadeBuff: CraftingBuff = {
  name: 'Converging Jade Cauldron',
  icon,
  canStack: false,
  stacks: 1,
  stats: undefined,
  effects: [],
  displayLocation: 'avatar',
  tooltip:
    'Each time you gain perfection, gain completion equal to <num>{trigger0.completion.amount}%</num> of it. Removed if you use a <name>Fusion</name> action.',
  triggeredEffects: [
    {
      trigger: 'perfectionGained',
      effects: [
        {
          kind: 'completion',
          amount: { value: 30, stat: undefined, eqn: 'amount / 100' },
          canCrit: false,
        },
      ],
    },
  ],
  onFusion: [{ kind: 'negate' }],
};

export const convergingJadeCauldron: CauldronItem = {
  kind: 'cauldron',
  name: 'Converging Jade Cauldron',
  description:
    'Pale jade ribs divide the inner wall into narrow troughs. As you guide qi through them, each trough draws the mixture inward beneath a low ring of polished copper.',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'bodyForging',
  stats: getCraftingEquipmentStats(
    'bodyForging',
    'Late',
    { pool: 0.2, control: 0.9, intensity: 0 },
    'cauldron',
  ),
  buffs: [{ buff: convergingJadeBuff, buffStacks: { value: 1, stat: undefined } }],
  valueTier: 0,
};

export const convergingJadeCauldronII: CauldronItem = {
  ...convergingJadeCauldron,
  name: 'Converging Jade Cauldron (II)',
  realm: 'meridianOpening',
  upgradedFrom: convergingJadeCauldron,
  minimumPotential: 3,
  stats: getCraftingEquipmentStats(
    'meridianOpening',
    'Late',
    { pool: 0.2, control: 0.9, intensity: 0 },
    'cauldron',
  ),
  upgradeHarmonies: {
    inscription: harmonyStatUpgrade('stats_control', 'Qi Control'),
  },
  valueTier: 0,
};

const upgradeCauldron = (previous: CauldronItem, realm: Realm, suffix: string): CauldronItem => ({
  ...previous,
  name: `Converging Jade Cauldron (${suffix})`,
  realm,
  upgradedFrom: previous,
  minimumPotential: realms.indexOf(realm) + 1,
  stats: getCraftingEquipmentStats(
    realm,
    'Late',
    { pool: 0.2, control: 0.9, intensity: 0 },
    'cauldron',
  ),
  upgradeHarmonies: {
    inscription: harmonyStatUpgrade('stats_control', 'Qi Control'),
  },
});

export const convergingJadeCauldronIII = upgradeCauldron(
  convergingJadeCauldronII,
  'qiCondensation',
  'III',
);
export const convergingJadeCauldronIV = upgradeCauldron(
  convergingJadeCauldronIII,
  'coreFormation',
  'IV',
);
export const convergingJadeCauldronV = upgradeCauldron(
  convergingJadeCauldronIV,
  'pillarCreation',
  'V',
);
export const convergingJadeCauldronVI = upgradeCauldron(
  convergingJadeCauldronV,
  'lifeFlourishing',
  'VI',
);

export const convergingJadeCauldrons = [
  convergingJadeCauldron,
  convergingJadeCauldronII,
  convergingJadeCauldronIII,
  convergingJadeCauldronIV,
  convergingJadeCauldronV,
  convergingJadeCauldronVI,
];
