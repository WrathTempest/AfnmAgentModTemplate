import { ClothingItem } from '../../../types/item';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { getClothingDefense } from '../../../util/entityUtils';
import { getClothingCharisma } from '../../../util/getClothingCharisma';
import {
  thunderAspect,
  galeAspect,
  mistAspect,
  monsoonAspect,
  blizzardAspect,
} from '../../techniques/cloud/cloud';
import { temperedTrigger } from '../../techniques/weapon/weapon';
import iconAsset from '../../../assets/item/clothing/StormtemperedPlate.png';
import { Buff } from '../../../types';

const buff: Buff = {
  name: 'Stormtempered Plate',
  icon: iconAsset,
  canStack: false,
  stats: undefined,
  tooltip: `At the start of each round, add <num>1</num> <name>Temper</name> to all your <name>Dancing Weapons</name> for each active <name>Storm Aspect</name> you have with at least <num>9</num> stacks.`,
  onRoundStartEffects: [
    {
      kind: 'trigger',
      triggerKey: temperedTrigger,
      amount: { value: 1, stat: undefined },
      condition: { kind: 'buff', buff: thunderAspect, mode: 'more', count: 9, hideBuff: true },
    },
    {
      kind: 'trigger',
      triggerKey: temperedTrigger,
      amount: { value: 1, stat: undefined },
      condition: { kind: 'buff', buff: galeAspect, mode: 'more', count: 9, hideBuff: true },
    },
    {
      kind: 'trigger',
      triggerKey: temperedTrigger,
      amount: { value: 1, stat: undefined },
      condition: { kind: 'buff', buff: mistAspect, mode: 'more', count: 9, hideBuff: true },
    },
    {
      kind: 'trigger',
      triggerKey: temperedTrigger,
      amount: { value: 1, stat: undefined },
      condition: { kind: 'buff', buff: monsoonAspect, mode: 'more', count: 9, hideBuff: true },
    },
    {
      kind: 'trigger',
      triggerKey: temperedTrigger,
      amount: { value: 1, stat: undefined },
      condition: { kind: 'buff', buff: blizzardAspect, mode: 'more', count: 9, hideBuff: true },
    },
  ],
  stacks: 1,
};

const description =
  'Traditionally made by craftsmen who followed the Gian armies into the Yanshi Yun storms, working the iron while lightning was still in the air. Though strong, these were considered to be flawed pieces as they channelled qi into a form that was poorly understood and without any real use. It was only during the rise of the Azurite that these became priceless heirlooms, as finally the qi unveiled its true form as the weapon arts.';

export const stormtemperedPlate: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 0.8),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 0.9),
    barrierMitigation: 7,
    cloudBoost: 20,
    weaponBoost: 20,
  },
  buffs: [
    {
      buff: buff,
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Stormtempered Plate',
  description,
  icon: iconAsset,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};

export const stormtemperedPlatePlus: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 0.9),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 1.0),
    barrierMitigation: 9,
    cloudBoost: 25,
    weaponBoost: 25,
  },
  buffs: [
    {
      buff: buff,
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Stormtempered Plate+',
  description,
  icon: iconAsset,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};

export const stormtemperedPlateS: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 1.0),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 1.1),
    barrierMitigation: 11,
    cloudBoost: 30,
    weaponBoost: 30,
  },
  buffs: [
    {
      buff: buff,
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Stormtempered Plate S',
  description,
  icon: iconAsset,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  upgradeHarmonies: {
    eccentricDecree: harmonyStatUpgrade('stats_defense', 'Armour'),
    forge: harmonyStatUpgrade('stats_barrierMitigation', 'Barrier Effectiveness'),
    resonance: harmonyStatUpgrade('stats_cloudBoost', 'Cloud Boost'),
    inscription: harmonyStatUpgrade('stats_weaponBoost', 'Weapon Boost'),
    enhancingEcho: harmonyStatUpgrade('stats_charisma', 'Charisma'),
  },
};

export const stormtemperedPlates = [
  stormtemperedPlate,
  stormtemperedPlatePlus,
  stormtemperedPlateS,
];
