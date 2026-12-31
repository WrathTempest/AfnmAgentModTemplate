import { Buff, ClothingItem, expectedPowerPerMuscle } from '../../../types';
import { getClothingDefense, getScaledStat } from '../../../util/entityUtils';
import { getClothingCharisma } from '../../../util/getClothingCharisma';
import { shadowSickness } from '../../mine/shadowSickness';

import icon from '../../../assets/item/clothing/GildedCarapaceMolten.png';

const description =
  "Plate stripped from a goldwalker's hide and beaten back into armour. Veins of cooled gold thread the dark metal, warm where they surface, and the mine's shadow still clings thick in the seams.";

// Goldwalkers petrify their prey by spreading gold through it. The plate cut from
// their hide keeps the habit: every blow that lands on the wearer pushes a little
// of that gold onto the attacker, so weathering the fight slowly turns the enemy
// brittle. The Shadow Sickness the plate carries bleeds the wearer each technique,
// and that bleed counts as taking damage too, so the corruption itself keeps
// feeding the petrification. The reactive debuff is the carapace's identity; the
// stat block and Shadow Sickness load scale with rarity.

// Golden Petrification: the brittle, gilded debuff the carapace spreads onto whatever
// damages its wearer.
const goldPetrify: Buff = {
  name: 'Gilding Petrification',
  icon: icon,
  canStack: true,
  stats: {
    vulnerability: {
      value: 3,
      stat: undefined,
      scaling: 'stacks',
      max: {
        value: 120,
        stat: undefined,
      },
    },
    weakness: {
      value: 3,
      stat: undefined,
      scaling: 'stacks',
      max: {
        value: 60,
        stat: undefined,
      },
    },
  },
  stacks: 1,
};

const petrifyingHide: Buff = {
  name: 'Petrifying Hide',
  icon,
  canStack: false,
  stats: undefined,
  tooltip: `When you take damage, inflict <num>1</num> stack of <name>${goldPetrify.name}</name> on the enemy.`,
  triggeredBuffEffects: [
    {
      trigger: 'takeDamage',
      effects: [
        {
          kind: 'buffTarget',
          buff: goldPetrify,
          amount: { value: 1, stat: undefined },
        },
      ],
    },
  ],
  stacks: 1,
};

export const gildedCarapaceR3: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 0.3),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 0.9),
    power: Math.floor(getScaledStat('lifeFlourishing', 'Early', expectedPowerPerMuscle) * 0.3),
    critchance: 4,
    critmultiplier: 40,
  },
  buffs: [
    {
      buff: shadowSickness,
      buffStacks: {
        value: 7,
        stat: undefined,
      },
    },
    {
      buff: petrifyingHide,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Gilded Carapace (Gleaming)',
  description,
  icon,
  stacks: 0,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};

export const gildedCarapaceR4: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 0.4),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 1),
    power: Math.floor(getScaledStat('lifeFlourishing', 'Early', expectedPowerPerMuscle) * 0.35),
    critchance: 5,
    critmultiplier: 50,
  },
  buffs: [
    {
      buff: shadowSickness,
      buffStacks: {
        value: 7,
        stat: undefined,
      },
    },
    {
      buff: petrifyingHide,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Gilded Carapace (Radiant)',
  description,
  icon,
  stacks: 0,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};

export const gildedCarapaceR5: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 0.5),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 1.1),
    power: Math.floor(getScaledStat('lifeFlourishing', 'Early', expectedPowerPerMuscle) * 0.4),
    critchance: 6,
    critmultiplier: 60,
  },
  buffs: [
    {
      buff: shadowSickness,
      buffStacks: {
        value: 7,
        stat: undefined,
      },
    },
    {
      buff: petrifyingHide,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Gilded Carapace (Molten)',
  description,
  icon,
  stacks: 0,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
};

export const gildedCarapaces = [gildedCarapaceR3, gildedCarapaceR4, gildedCarapaceR5];
