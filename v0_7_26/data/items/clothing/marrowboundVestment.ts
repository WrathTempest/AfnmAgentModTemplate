import { ClothingItem } from '../../../types/item';
import { Buff } from '../../../types/buff';
import { getClothingDefense } from '../../../util/entityUtils';
import { getClothingCharisma } from '../../../util/getClothingCharisma';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { getFlatHealth } from '../../../util/battleLengthToTTK';

import iconAsset from '../../../assets/item/clothing/MarrowboundVestment.png';

const description =
  "Each soul marrow plate is cut through with formations that draw outward from the body, pulling the qi a cultivator bleeds out under blood-arts self-wounding into the layered hide above. Dead-qi crystal wire stitched along the seams stills the captured qi, while the soul marrow forces it to set into solid form inside the hide. The result is a second skin of the wearer's own essence sitting between flesh and cloth, thickened by every wound the cultivator inflicts on themselves and the first thing cut into by anything that strikes them.";

const makeBulwark = (parentName: string, conversion: number): Buff => ({
  name: `${parentName} Bulwark`,
  icon: iconAsset,
  canStack: false,
  stats: undefined,
  type: 'blood',
  guardianIntercept: {
    percent: { value: 100, stat: undefined, cantUpgrade: true },
    maxHp: {
      value: getFlatHealth('lifeFlourishing', 'Late', 0.01 * conversion),
      stat: undefined,
      cantUpgrade: true,
      upgradeKey: 'bulwarkConversion',
    },
    refreshMode: 'extend',
  },
  stacks: 1,
  combatImage: {
    image: iconAsset,
    position: 'guardian',
  },
});

const makeBuff = (name: string, conversion: number): Buff => {
  const bulwark = makeBulwark(name, conversion);
  return {
    name,
    icon: iconAsset,
    canStack: false,
    stats: undefined,
    tooltip: `For every <num>1%</num> of <name>True Damage</name> you deal to yourself, gain a share of your max health as a <name>${bulwark.name}</name>.`,
    triggeredBuffEffects: [
      {
        trigger: 'takeDamage-true',
        effects: [
          {
            kind: 'buffSelf',
            buff: bulwark,
            // round(damagePercent) guards against floating-point error: damageSelf
            // computes damagePercent as damageTaken / onePercentHp, and for many
            // maxhp values that lands on 89.99999... or 90.00000...01. evaluateScaling
            // floors values > 10, so 90 % damage could otherwise spawn 89 bulwark stacks.
            amount: { value: 1, stat: undefined, eqn: 'round(damagePercent)' },
          },
        ],
      },
    ],
    stacks: 1,
  };
};

export const marrowboundVestment: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 0.8),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 0.5),
    barrierMitigation: 7,
    bloodBoost: 20,
  },
  buffs: [
    {
      buff: makeBuff('Marrowbound Vestment', 1),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Marrowbound Vestment',
  description,
  icon: iconAsset,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};

export const marrowboundVestmentPlus: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 0.9),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 0.5),
    barrierMitigation: 9,
    bloodBoost: 25,
  },
  buffs: [
    {
      buff: makeBuff('Marrowbound Vestment+', 2),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Marrowbound Vestment+',
  description,
  icon: iconAsset,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};

export const marrowboundVestmentS: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 1.0),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 0.5),
    barrierMitigation: 11,
    bloodBoost: 30,
  },
  buffs: [
    {
      buff: makeBuff('Marrowbound Vestment S', 3),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Marrowbound Vestment S',
  description,
  icon: iconAsset,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  upgradeHarmonies: {
    eccentricDecree: harmonyStatUpgrade('stats_defense', 'Armour'),
    forge: harmonyStatUpgrade('stats_barrierMitigation', 'Barrier Effectiveness'),
    alchemical: harmonyStatUpgrade('stats_bloodBoost', 'Blood Boost'),
    inscription: harmonyStatUpgrade('stats_charisma', 'Charisma'),
    resonance: harmonyStatUpgrade('bulwarkConversion', 'Bulwark', {
        tooltip:
          'Increase the max health converted into the <name>Bulwark</name> by <num>{change}%</num>',
      }),
    enhancingEcho: harmonyStatUpgrade('stats_protection', 'Protection'),
  },
};

export const marrowboundVestments = [
  marrowboundVestment,
  marrowboundVestmentPlus,
  marrowboundVestmentS,
];
