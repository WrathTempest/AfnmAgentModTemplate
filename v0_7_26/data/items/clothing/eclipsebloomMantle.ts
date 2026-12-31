import { getFlatHealth } from '../../../util/battleLengthToTTK';
import { ClothingItem } from '../../../types/item';
import { Buff } from '../../../types/buff';

import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { getClothingDefense } from '../../../util/entityUtils';
import { getClothingCharisma } from '../../../util/getClothingCharisma';
import { ironBlossom, radiantBlossom, razorBlossom } from '../../techniques/blossom/blossom';
import { sunlight, moonlight } from '../../techniques/celestial/celestial';
import { flag } from '../../../util/flag';

import icon from '../../../assets/item/clothing/EclipsebloomMantle.png';

const eclipseCondition = `${flag(sunlight.name)} > 0 && ${flag(moonlight.name)} > 0`;

const makeRegaliaBuff = (name: string): Buff => ({
  name,
  icon,
  canStack: false,
  stats: undefined,
  tooltip: `After each technique if there is <name>Sunlight</name> then gain <num>1</num> stack of <name>${razorBlossom.name}</name>, if there is <name>Moonlight</name> then gain <num>1</num> stack of <name>${ironBlossom.name}</name>. If both are present, also gain <num>1</num> stack of <name>${radiantBlossom.name}</name>.`,
  afterTechniqueEffects: [
    {
      kind: 'buffSelf',
      condition: { kind: 'condition', condition: `${flag(sunlight.name)} > 0` },
      buff: razorBlossom,
      amount: { value: 1, stat: undefined },
    },
    {
      kind: 'buffSelf',
      condition: { kind: 'condition', condition: `${flag(moonlight.name)} > 0` },
      buff: ironBlossom,
      amount: { value: 1, stat: undefined },
    },
    {
      kind: 'buffSelf',
      condition: { kind: 'condition', condition: eclipseCondition },
      buff: radiantBlossom,
      amount: { value: 1, stat: undefined },
    },
  ],
  stacks: 0,
});

const regaliaDescription =
  'It was only in the days of Lu Bu Lin that blossom cultivators finally understood the mechanism that on occasion empowered their arts. Before his time, the rare occurrence of a surge of blossom was treated as a gift of the heavens, uncontrollable and unpredictable, but always welcome. After the celestial arts were introduced properly, such phenomena were finally controllable, allowing cultivators to surge to ever greater heights of power.';

export const eclipsebloomMantle: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 1.2),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 0.5),
    maxbarrier: Math.floor(getFlatHealth('lifeFlourishing', 'Early') * 0.2),
    celestialBoost: 10,
    blossomBoost: 10,
  },
  buffs: [
    {
      buff: makeRegaliaBuff('Eclipsebloom Mantle'),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Eclipsebloom Mantle',
  description: regaliaDescription,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};

export const eclipsebloomMantlePlus: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 1.4),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 0.5),
    maxbarrier: Math.floor(getFlatHealth('lifeFlourishing', 'Early') * 0.3),
    celestialBoost: 15,
    blossomBoost: 15,
  },
  buffs: [
    {
      buff: makeRegaliaBuff('Eclipsebloom Mantle+'),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Eclipsebloom Mantle+',
  description: regaliaDescription,
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};

export const eclipsebloomMantleS: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 1.6),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 0.5),
    maxbarrier: Math.floor(getFlatHealth('lifeFlourishing', 'Early') * 0.4),
    celestialBoost: 20,
    blossomBoost: 20,
  },
  buffs: [
    {
      buff: makeRegaliaBuff('Eclipsebloom Mantle S'),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Eclipsebloom Mantle S',
  description: regaliaDescription,
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  upgradeHarmonies: {
    eccentricDecree: harmonyStatUpgrade('stats_defense', 'Armour'),
    resonance: harmonyStatUpgrade('stats_maxbarrier', 'Max Barrier'),
    forge: harmonyStatUpgrade('stats_celestialBoost', 'Celestial Boost'),
    alchemical: harmonyStatUpgrade('stats_blossomBoost', 'Blossom Boost'),
    enhancingEcho: harmonyStatUpgrade('stats_charisma', 'Charisma'),
  },
};
