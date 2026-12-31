import { getFlatHealth } from '../../../util/battleLengthToTTK';
import { ClothingItem } from '../../../types/item';
import { Buff } from '../../../types/buff';

import { getClothingDefense } from '../../../util/entityUtils';
import { getClothingCharisma } from '../../../util/getClothingCharisma';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { radiantBlossom, razorBlossom, toxicBlossom } from '../../techniques/blossom/blossom';

import icon from '../../../assets/item/clothing/BlossomruinRobe.png';

const makePerfectedBuff = (name: string, value: number): Buff => ({
  name,
  icon,
  canStack: false,
  stats: undefined,
  tooltip:
    'After each technique deal {damage.amount} damage per <name>Razor Blossom</name>, <name>Toxic Blossom</name>, and <name>Radiant Blossom</name> you have.',
  afterTechniqueEffects: [
    {
      kind: 'damage',
      amount: {
        value,
        stat: 'power',
        scaling: razorBlossom.name,
        upgradeKey: 'power',
      },
    },
    {
      kind: 'damage',
      amount: {
        value,
        stat: 'power',
        scaling: toxicBlossom.name,
        upgradeKey: 'power',
      },
    },
    {
      kind: 'damage',
      amount: {
        value,
        stat: 'power',
        scaling: radiantBlossom.name,
        upgradeKey: 'power',
      },
    },
  ],
  stacks: 1,
});

const perfectedDescription =
  'It is said that a robe such as this was donned by Dong Tiang when he shredded the four Scarlet Tyrants, the overlords of the demonic sects ravaging the world in the age of legends. Few reliable accounts exist of that distant past, but all agree on the sheer horror of living under such twisted cultivators. Why exactly they sunk into their depravity remains a mystery, as all that remains of the accounts are how the blossom arts let the world regrow, heal, and blossom with new life.';

export const blossomruinRobe: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 1.5),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 0.5),
    maxbarrier: Math.floor(getFlatHealth('lifeFlourishing', 'Early') * 0.1),
    blossomBoost: 10,
  },
  buffs: [
    {
      buff: makePerfectedBuff('Blossomruin Robe', 0.1),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Blossomruin Robe',
  description: perfectedDescription,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};

export const blossomruinRobePlus: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 1.7),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 0.5),
    maxbarrier: Math.floor(getFlatHealth('lifeFlourishing', 'Early') * 0.15),
    blossomBoost: 15,
  },
  buffs: [
    {
      buff: makePerfectedBuff('Blossomruin Robe+', 0.15),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Blossomruin Robe+',
  description: perfectedDescription,
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};

export const blossomruinRobeS: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 1.9),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 0.5),
    maxbarrier: Math.floor(getFlatHealth('lifeFlourishing', 'Early') * 0.2),
    blossomBoost: 20,
  },
  buffs: [
    {
      buff: makePerfectedBuff('Blossomruin Robe S', 0.2),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Blossomruin Robe S',
  description: perfectedDescription,
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  upgradeHarmonies: {
    forge: harmonyStatUpgrade('stats_defense', 'Armour'),
    resonance: harmonyStatUpgrade('stats_maxbarrier', 'Max Barrier'),
    alchemical: harmonyStatUpgrade('stats_blossomBoost', 'Blossom Boost'),
    eccentricDecree: harmonyStatUpgrade('stats_charisma', 'Charisma'),
    enhancingEcho: harmonyStatUpgrade('power', 'Damage', {
        threshold: 3,
        percent: 10,
        tooltip:
          'Increase damage per <name>Blossom</name> after each technique by <num>{change}%</num>',
      }),
  },
};
