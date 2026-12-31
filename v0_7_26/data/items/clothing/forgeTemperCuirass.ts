import { ClothingItem } from '../../../types/item';
import { Buff } from '../../../types/buff';
import { harmonyStacksStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { getClothingDefense } from '../../../util/entityUtils';
import { getClothingCharisma } from '../../../util/getClothingCharisma';
import { temperedTrigger } from '../../techniques/weapon/weapon';

import iconAsset from '../../../assets/item/clothing/Forge-TemperCuirass.png';

const description =
  'Forged from soulbone plates set over treated scale, this cuirass channels each blow the wearer absorbs into the summoned weapons they wield, sharpening every blade still in the field through whatever punishment the engagement provides.';

const makeBuff = (name: string): Buff => ({
  name,
  icon: iconAsset,
  canStack: false,
  stats: undefined,
  tooltip: `Each time you take damage to your health, add {trigger.amount} <name>Temper</name> to all your <name>Dancing Weapons</name>.`,
  triggeredBuffEffects: [
    {
      trigger: 'takeDamage',
      effects: [
        {
          kind: 'trigger',
          triggerKey: temperedTrigger,
          // The enhancingEcho harmony's `temperStacks` upgrade must reach this
          // amount, so the `upgradeKey` is tagged on the effect rather than left
          // to the global harmony walk - the `cantUpgrade` flag would have hidden
          // the amount entirely.
          amount: { value: 1, stat: undefined, upgradeKey: 'temperStacks' },
        },
      ],
    },
  ],
  stacks: 1,
});

export const forgeTemperCuirass: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 0.8),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 0.9),
    barrierMitigation: 7,
    weaponBoost: 20,
  },
  buffs: [
    {
      buff: makeBuff('Forge-Temper Cuirass'),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Forge-Temper Cuirass',
  description,
  icon: iconAsset,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};

export const forgeTemperCuirassPlus: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 0.9),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 1.0),
    barrierMitigation: 9,
    weaponBoost: 25,
  },
  buffs: [
    {
      buff: makeBuff('Forge-Temper Cuirass+'),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Forge-Temper Cuirass+',
  description,
  icon: iconAsset,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};

export const forgeTemperCuirassS: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 1.0),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 1.1),
    barrierMitigation: 11,
    weaponBoost: 30,
  },
  buffs: [
    {
      buff: makeBuff('Forge-Temper Cuirass S'),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Forge-Temper Cuirass S',
  description,
  icon: iconAsset,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  upgradeHarmonies: {
    forge: harmonyStatUpgrade('stats_defense', 'Armour'),
    alchemical: harmonyStatUpgrade('stats_barrierMitigation', 'Barrier Effectiveness'),
    inscription: harmonyStatUpgrade('stats_weaponBoost', 'Weapon Boost'),
    // The cuirass's defining effect is the Temper grant per damage taken, so
    // enhancingEcho targets the trigger `amount` instead of the cosmetic
    // charisma stat.
    enhancingEcho: harmonyStacksStep('temperStacks', 'Temper', 13),
  },
};

export const forgeTemperCuirasses = [
  forgeTemperCuirass,
  forgeTemperCuirassPlus,
  forgeTemperCuirassS,
];
