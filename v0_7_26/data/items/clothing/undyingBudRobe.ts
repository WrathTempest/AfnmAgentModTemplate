import { ClothingItem } from '../../../types/item';
import { Buff } from '../../../types/buff';
import { getClothingDefense } from '../../../util/entityUtils';
import { getClothingCharisma } from '../../../util/getClothingCharisma';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { fragrantBlossom, seedBloomComplete } from '../../techniques/blossom/blossom';
import { flag } from '../../../util/flag';

import iconAsset from '../../../assets/item/clothing/UndyingBudRobe.png';

const description =
  "A robe of treated husks and seed-pod fibre, the panels overlaid with dead-qi crystal in repeating pinprick patterns. Among the two camps of blossom cultivation, endless growth and the cycle of rot and rebirth, this is a garment of the latter. The rebirth camp's smaller sects argued every bloom was an entry into rotation rather than a climax, and built garments like this to make their point in the field.";

const makeBuff = (name: string): Buff => ({
  name,
  icon: iconAsset,
  canStack: false,
  stats: undefined,
  tooltip: `When a type of <name>Seed</name> finishes blooming, consume <num>6</num> stacks of <name>${fragrantBlossom.name}</name> to replant <num>1</num> stack of that seed type.`,
  triggeredBuffEffects: [
    {
      trigger: seedBloomComplete,
      effects: [
        {
          kind: 'defer',
          condition: {
            kind: 'condition',
            condition: `${flag(fragrantBlossom.name)} >= 6`,
          },
          effects: [
            {
              kind: 'buffSelf',
              buff: { kind: 'triggerSource' },
              amount: { value: 1, stat: undefined },
            },
          ],
        },
        {
          kind: 'consumeSelf',
          buff: fragrantBlossom,
          amount: { value: 6, stat: undefined },
          condition: {
            kind: 'condition',
            condition: `${flag(fragrantBlossom.name)} >= 6`,
          },
        },
      ],
    },
  ],
  stacks: 1,
});

export const undyingBudRobe: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 0.8),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 0.5),
    barrierMitigation: 7,
    blossomBoost: 20,
  },
  buffs: [
    {
      buff: makeBuff('Undying Bud Robe'),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Undying Bud Robe',
  description,
  icon: iconAsset,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};

export const undyingBudRobePlus: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 0.9),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 0.5),
    barrierMitigation: 9,
    blossomBoost: 25,
  },
  buffs: [
    {
      buff: makeBuff('Undying Bud Robe+'),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Undying Bud Robe+',
  description,
  icon: iconAsset,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};

export const undyingBudRobeS: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 1.0),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 0.5),
    barrierMitigation: 11,
    blossomBoost: 30,
  },
  buffs: [
    {
      buff: makeBuff('Undying Bud Robe S'),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Undying Bud Robe S',
  description,
  icon: iconAsset,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  upgradeHarmonies: {
    inscription: harmonyStatUpgrade('stats_defense', 'Armour'),
    alchemical: harmonyStatUpgrade('stats_blossomBoost', 'Blossom Boost'),
    eccentricDecree: harmonyStatUpgrade('stats_barrierMitigation', 'Barrier Effectiveness'),
    forge: harmonyStatUpgrade('stats_charisma', 'Charisma'),
    resonance: harmonyStatUpgrade('stats_maxhp', 'Max Health'),
    enhancingEcho: harmonyStatUpgrade('stats_protection', 'Protection'),
  },
};

export const undyingBudRobes = [undyingBudRobe, undyingBudRobePlus, undyingBudRobeS];
