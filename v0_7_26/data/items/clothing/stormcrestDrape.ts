import { ClothingItem } from '../../../types/item';
import { Buff } from '../../../types/buff';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { getClothingDefense } from '../../../util/entityUtils';
import { getClothingCharisma } from '../../../util/getClothingCharisma';
import { flag } from '../../../util/flag';
import { clouds, aspectType } from '../../techniques/cloud/cloud';

import iconAsset from '../../../assets/item/clothing/StormcrestDrape.png';

const description =
  'A long drape panelled in ossified meridian, the seams stitched through with dead-qi crystal threads. The Gian houses cut their formal cloud-arts garments to this shape, heavy at the shoulders and stiff along the spine, more a coat of office than armour. Envoys travelling under the house banner kept theirs worked-into before they set out, preferring to step into a foreign court already carrying a storm rather than gather one within sight of their hosts.';

const makeBuff = (name: string, stacksPerCostIncrease: number): Buff => {
  const groupSize = stacksPerCostIncrease;
  const cloudCount = flag(clouds.name);
  const fullGroups = 'stormcrestFullGroups';
  const convertedStacks = 'stormcrestConvertedStacks';
  const paidGroups = `floor(${convertedStacks} / ${groupSize})`;
  const costs = Array.from(
    { length: groupSize * 2 },
    (_, index) => Math.floor(index / groupSize) + 1,
  ).join(', ');

  return {
    name,
    icon: iconAsset,
    canStack: false,
    stats: undefined,
    tooltip: `At the end of each round, consume <name>${clouds.name}</name> to add stacks to your highest <name>${aspectType}</name>. Each stack initially costs <num>1</num> Cloud, increasing by <num>1</num> Cloud after every <num>${groupSize}</num> ${groupSize === 1 ? 'stack' : 'stacks'} gained (<num>${costs}...</num>).`,
    onRoundEffects: [
      // A full group grants groupSize stacks. Buying k groups costs
      // groupSize * k * (k + 1) / 2 Clouds. Invert that sum, then buy
      // the affordable part of the next group at its higher unit cost.
      {
        kind: 'setState',
        key: fullGroups,
        mode: 'set',
        value: {
          value: 1,
          stat: undefined,
          eqn: `floor((sqrt(1 + 8 * ${cloudCount} / ${groupSize}) - 1) / 2)`,
        },
      },
      {
        kind: 'setState',
        key: convertedStacks,
        mode: 'set',
        value: {
          value: 1,
          stat: undefined,
          eqn: `${flag(aspectType)} > 0 ? ${groupSize} * ${fullGroups} + floor((${cloudCount} - ${groupSize} * ${fullGroups} * (${fullGroups} + 1) / 2) / (${fullGroups} + 1)) : 0`,
        },
      },
      // Pay the snapshotted cost before Aspect-gain listeners can change Clouds.
      {
        kind: 'consumeSelf',
        buff: clouds,
        amount: {
          value: 1,
          stat: undefined,
          eqn: `${groupSize} * ${paidGroups} * (${paidGroups} + 1) / 2 + (${convertedStacks} - ${groupSize} * ${paidGroups}) * (${paidGroups} + 1)`,
        },
      },
      {
        kind: 'modifyBuffGroup',
        group: aspectType,
        mode: 'highest',
        amount: { value: 1, stat: undefined, eqn: convertedStacks },
      },
    ],
    stacks: 1,
  };
};

export const stormcrestDrape: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 0.8),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 0.5),
    barrierMitigation: 7,
    cloudBoost: 20,
  },
  buffs: [
    {
      buff: makeBuff('Stormcrest Drape', 1),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Stormcrest Drape',
  description,
  icon: iconAsset,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};

export const stormcrestDrapePlus: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 0.9),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 0.5),
    barrierMitigation: 9,
    cloudBoost: 25,
  },
  buffs: [
    {
      buff: makeBuff('Stormcrest Drape+', 2),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Stormcrest Drape+',
  description,
  icon: iconAsset,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};

export const stormcrestDrapeS: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 1.0),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 0.5),
    barrierMitigation: 11,
    cloudBoost: 30,
  },
  buffs: [
    {
      buff: makeBuff('Stormcrest Drape S', 3),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Stormcrest Drape S',
  description,
  icon: iconAsset,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  upgradeHarmonies: {
    enhancingEcho: harmonyStatUpgrade('stats_defense', 'Armour'),
    alchemical: harmonyStatUpgrade('stats_barrierMitigation', 'Barrier Effectiveness'),
    inscription: harmonyStatUpgrade('stats_cloudBoost', 'Cloud Boost'),
    eccentricDecree: harmonyStatUpgrade('stats_charisma', 'Charisma'),
    resonance: harmonyStatUpgrade('stats_maxhp', 'Max Health'),
  },
};

export const stormcrestDrapes = [stormcrestDrape, stormcrestDrapePlus, stormcrestDrapeS];
