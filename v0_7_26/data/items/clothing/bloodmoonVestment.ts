import { getFlatHealth } from '../../../util/battleLengthToTTK';
import { ClothingItem } from '../../../types/item';

import { getClothingDefense } from '../../../util/entityUtils';
import { getClothingCharisma } from '../../../util/getClothingCharisma';
import { harmonyStacksStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { moonlight } from '../../techniques/celestial/celestial';
import { bloodReservoir } from '../../techniques/blood/blood';
import iconAsset from '../../../assets/item/clothing/BloodmoonVestment.png';

const description =
  "A vestment of layered midnight silk and tight-woven crimson thread, the two materials locked together in a grid pattern that is both flexible but also unbreakably strong. Formations are layed into the fabric, the channels running from the collar to the waist where they culminate in small tubes that poke through the surface. When a cultivator channels the blood arts, these formations awake, discharging an equal amount of celestial qi into the surroundings in accordance with the cultivator's mastery.";

export const bloodmoonVestment: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 0.9),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 0.5),
    maxhp: Math.floor(getFlatHealth('lifeFlourishing', 'Late') * 0.1),
    celestialBoost: 15,
    bloodBoost: 15,
  },
  buffs: [
    {
      buff: {
        name: 'Bloodmoon Vestment',
        icon: iconAsset,
        canStack: false,
        stats: undefined,
        onRoundStartEffects: [
          {
            kind: 'buffSelf',
            buff: bloodReservoir,
            amount: {
              value: 1,
              stat: undefined,
              scaling: moonlight.name,
              upgradeKey: 'stacks',
            },
          },
        ],
        stacks: 1,
      },
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Bloodmoon Vestment',
  description,
  icon: iconAsset,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};

export const bloodmoonVestmentPlus: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 1.0),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 0.5),
    maxhp: Math.floor(getFlatHealth('lifeFlourishing', 'Late') * 0.15),
    celestialBoost: 20,
    bloodBoost: 20,
  },
  buffs: [
    {
      buff: {
        name: 'Bloodmoon Vestment+',
        icon: iconAsset,
        canStack: false,
        stats: undefined,
        onRoundStartEffects: [
          {
            kind: 'buffSelf',
            buff: bloodReservoir,
            amount: {
              value: 2,
              stat: undefined,
              scaling: moonlight.name,
              upgradeKey: 'stacks',
            },
          },
        ],
        stacks: 1,
      },
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Bloodmoon Vestment+',
  description,
  icon: iconAsset,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};

export const bloodmoonVestmentS: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 1.1),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 0.5),
    maxhp: Math.floor(getFlatHealth('lifeFlourishing', 'Late') * 0.2),
    celestialBoost: 25,
    bloodBoost: 25,
  },
  buffs: [
    {
      buff: {
        name: 'Bloodmoon Vestment S',
        icon: iconAsset,
        canStack: false,
        stats: undefined,
        onRoundStartEffects: [
          {
            kind: 'buffSelf',
            buff: bloodReservoir,
            amount: {
              value: 2,
              stat: undefined,
              scaling: moonlight.name,
              upgradeKey: 'moonlightStacks',
            },
          },
        ],
        stacks: 1,
      },
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Bloodmoon Vestment S',
  description,
  icon: iconAsset,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  upgradeHarmonies: {
    forge: harmonyStacksStep('moonlightStacks', bloodReservoir.name, 13, {
        tooltip: `Increase <name>{buff}</name> stacks gained per stack of <name>${moonlight.name}</name> by <num>{change}</num>`,
      }),
    enhancingEcho: harmonyStatUpgrade('stats_defense', 'Armour'),
    resonance: harmonyStatUpgrade('stats_maxhp', 'Max Health'),
    alchemical: harmonyStatUpgrade('stats_celestialBoost', 'Celestial Boost'),
    inscription: harmonyStatUpgrade('stats_bloodBoost', 'Blood Boost'),
  },
};

export const bloodmoonVestments = [bloodmoonVestment, bloodmoonVestmentPlus, bloodmoonVestmentS];
