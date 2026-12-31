import { ClothingItem } from '../../../types/item';
import { Buff } from '../../../types/buff';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { getClothingDefense } from '../../../util/entityUtils';
import { getClothingCharisma } from '../../../util/getClothingCharisma';

import icon from '../../../assets/item/clothing/PureLianjinBandolier.png';

const makePerfectedBuff = (
  name: string,
  powerMax: number,
  mitMax: number,
  protMax: number,
): Buff => ({
  name,
  icon,
  canStack: false,
  stats: {
    power: {
      value: 0.005,
      stat: 'power',
      scaling: 'toxicity',
      upgradeKey: 'lianjinPower',
      max: {
        value: powerMax,
        stat: 'power',
        upgradeKey: 'lianjinPowerMax',
      },
    },
    barrierMitigation: {
      value: 0.1,
      stat: undefined,
      scaling: 'toxicity',
      upgradeKey: 'lianjinBarrier',
      max: {
        value: mitMax,
        stat: undefined,
        upgradeKey: 'lianjinBarrierMax',
      },
    },
    protection: {
      value: 0.1,
      stat: undefined,
      scaling: 'toxicity',
      upgradeKey: 'lianjinProtection',
      max: {
        value: protMax,
        stat: undefined,
        upgradeKey: 'lianjinProtectionMax',
      },
    },
  },
  stacks: 1,
});

const perfectedDescription =
  'A bandolier that contains a special concoction known as Lianjin. A fascinating substance, inert on its own, but when in the presence of pill toxicity can morph into something entirely different. Why exactly it can do this is unknown, but it implies something strange. If power can be drawn <i>from</i> toxicity, that must mean that toxicity itself holds an energy within it that can be harnessed. And that means the energy must be drawn from the craft itself. And if that holds true, it must mean that pills can be created <i>without</i> toxicity.';

export const pureLianjinBandolier: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 1),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 0.5),
    resistance: -50,
    itemEffectiveness: 15,
  },
  buffs: [
    {
      buff: makePerfectedBuff('Pure Lianjin', 1, 10, 10),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Pure Lianjin Bandolier',
  description: perfectedDescription,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};

export const pureLianjinBandolierPlus: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 1.2),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 0.5),
    resistance: -45,
    itemEffectiveness: 20,
  },
  buffs: [
    {
      buff: makePerfectedBuff('Pure Lianjin+', 2, 20, 30),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Pure Lianjin Bandolier+',
  description: perfectedDescription,
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};

export const pureLianjinBandolierS: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 1.3),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 0.5),
    resistance: -40,
    itemEffectiveness: 25,
  },
  buffs: [
    {
      buff: makePerfectedBuff('Pure Lianjin S', 3, 30, 50),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Pure Lianjin Bandolier S',
  description: perfectedDescription,
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  upgradeHarmonies: {
    alchemical: harmonyStatUpgrade('lianjinPowerMax', 'Power', {
        tooltip: 'Increase maximum <name>Power</name> by <num>{change}%</num>',
      }),
    forge: harmonyStatUpgrade('lianjinPower', 'Buff Power', { percent: 10 }),
    enhancingEcho: harmonyStatUpgrade('lianjinProtection', 'Protection', {
        tooltip:
          'Increase <name>Protection</name> gained per <name>Toxicity</name> by <num>{change}%</num>',
      }),
    inscription: harmonyStatUpgrade('lianjinBarrierMax', 'Barrier Effectiveness', {
        tooltip: 'Increase maximum <name>Barrier Effectiveness</name> by <num>{change}%</num>',
      }),
    resonance: harmonyStatUpgrade('lianjinBarrier', 'Barrier Effectiveness', {
        tooltip:
          'Increase <name>Barrier Effectiveness</name> gained per <name>Toxicity</name> by <num>{change}%</num>',
      }),
    eccentricDecree: harmonyStatUpgrade('lianjinProtectionMax', 'Protection', {
        tooltip: 'Increase maximum <name>Protection</name> by <num>{change}%</num>',
      }),
  },
};
