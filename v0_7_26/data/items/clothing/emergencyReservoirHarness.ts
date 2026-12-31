import { getFlatHealth } from '../../../util/battleLengthToTTK';
import { Buff, ClothingItem } from '../../../types';
import { getClothingDefense } from '../../../util/entityUtils';
import { getClothingCharisma } from '../../../util/getClothingCharisma';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import icon from '../../../assets/item/clothing/emergencyReservoirHarness.png';
import { qiVial } from '../../techniques/none/immortalFang/qiVial';

const makeEmergencyReservoirBuff = (name: string): Buff => ({
  name,
  icon,
  canStack: false,
  stats: undefined,
  tooltip:
    'When you would take health damage, consume <num>1</num> <name>Qi Vial</name> to reduce that damage by <num>30%</num>.',
  damageInterceptorEffects: [
    {
      phase: 'postBarrier',
      damageTypes: ['normal', 'corrupt'],
      trigger: {
        kind: 'buff',
        buff: qiVial,
        count: 1,
        mode: 'more',
      },
      damageModifier: {
        kind: 'reduce',
        percent: 30,
      },
      effects: [
        {
          kind: 'consumeSelf',
          buff: qiVial,
          amount: {
            value: 1,
            stat: undefined,
          },
        },
      ],
    },
  ],
  stacks: 1,
});

const description =
  "Black metal plates overlap across the chest, with a silver-lined row of vial sockets set over the sternum. Engraved channels connect each socket to regulator nodes embedded in the inner lining. When a blow reaches the inner plates, the nearest node cracks a vial's seal and spreads its blue-white qi over the point of impact.";

const makeHarness = (
  name: string,
  rarity: ClothingItem['rarity'],
  defense: number,
  barrierMitigation: number,
  barrierCapacity: number,
): ClothingItem => ({
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 0.8),
  stats: {
    defense: getClothingDefense('lifeFlourishing', defense),
    barrierMitigation,
    maxbarrier: Math.floor(getFlatHealth('lifeFlourishing', 'Late') * barrierCapacity),
  },
  buffs: [
    {
      buff: makeEmergencyReservoirBuff(name),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name,
  description,
  icon,
  stacks: 1,
  rarity,
  realm: 'lifeFlourishing',
});

export const emergencyReservoirHarness = makeHarness(
  'Emergency Reservoir Harness',
  'empowered',
  0.6,
  10,
  0.8,
);

export const emergencyReservoirHarnessPlus = makeHarness(
  'Emergency Reservoir Harness+',
  'resplendent',
  0.7,
  13,
  1.1,
);

export const emergencyReservoirHarnessS: ClothingItem = {
  ...makeHarness('Emergency Reservoir Harness S', 'incandescent', 0.8, 16, 1.4),
  upgradeHarmonies: {
    forge: harmonyStatUpgrade('stats_defense', 'Armour'),
    alchemical: harmonyStatUpgrade('stats_barrierMitigation', 'Barrier Effectiveness'),
    resonance: harmonyStatUpgrade('stats_maxbarrier', 'Max Barrier'),
  },
};

export const emergencyReservoirHarnesses = [
  emergencyReservoirHarness,
  emergencyReservoirHarnessPlus,
  emergencyReservoirHarnessS,
];
