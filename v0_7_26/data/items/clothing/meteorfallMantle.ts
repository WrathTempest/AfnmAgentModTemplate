import { ClothingItem } from '../../../types/item';
import { Buff } from '../../../types/buff';
import { harmonyCustom, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { getClothingDefense } from '../../../util/entityUtils';
import { getClothingCharisma } from '../../../util/getClothingCharisma';
import { meteor, celestialRotation } from '../../techniques/celestial/celestial';

import iconAsset from '../../../assets/item/clothing/MeteorfallMantle.png';

const conversionRequirement = 5;
const conversionRequirementReduction = 1;
const minimumConversionRequirement = 1;

const description =
  'Woven from dead-qi crystal threads pressed between layers of treated scale, the mantle is favoured by celestial cultivators who chase falling stars through aggressive rotation. Each completed cycle of sun into moon and back drags a fresh meteor from the firmasphere, the rapid cycling heaping mass onto the falling star before it can finish its descent.';

const makeBuff = (name: string): Buff => ({
  name,
  icon: iconAsset,
  canStack: false,
  stats: undefined,
  tooltip: `Every <num>{triggered.buffSelf.condition.count}</num> [[{triggered.buffSelf.condition.count} | 1 : time | times]] you convert between <name>Sunlight</name> and <name>Moonlight</name>, summon {triggered.buffSelf.amount} of <name>Meteor</name>.`,
  initialState: {
    conversions: '0',
  },
  stateTooltip: `<name>Conversions</name>: <num>{conversions}</num> / <num>{triggered.buffSelf.condition.count}</num>`,
  triggeredBuffEffects: [
    {
      trigger: celestialRotation,
      effects: [
        {
          kind: 'setState',
          key: 'conversions',
          value: {
            value: 1,
            stat: undefined,
            eqn: 'conversions + 1',
          },
        },
        {
          kind: 'buffSelf',
          condition: {
            kind: 'condition',
            condition: 'conversions >= count',
            count: conversionRequirement,
            upgradeKey: 'conversionRequirement',
          },
          buff: meteor,
          amount: {
            value: 1,
            stat: undefined,
          },
        },
        {
          kind: 'setState',
          key: 'conversions',
          condition: {
            kind: 'condition',
            condition: 'conversions >= count',
            count: conversionRequirement,
            upgradeKey: 'conversionRequirement',
          },
          value: {
            value: 0,
            stat: undefined,
          },
        },
      ],
    },
  ],
  stacks: 1,
});

export const meteorfallMantle: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 0.8),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 0.5),
    barrierMitigation: 6,
    celestialBoost: 20,
  },
  buffs: [
    {
      buff: makeBuff('Meteorfall Mantle'),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Meteorfall Mantle',
  description,
  icon: iconAsset,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};

export const meteorfallMantlePlus: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 0.9),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 0.5),
    barrierMitigation: 8,
    celestialBoost: 25,
  },
  buffs: [
    {
      buff: makeBuff('Meteorfall Mantle'),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Meteorfall Mantle+',
  description,
  icon: iconAsset,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};

export const meteorfallMantleS: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 1.0),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 0.5),
    barrierMitigation: 10,
    celestialBoost: 30,
  },
  buffs: [
    {
      buff: makeBuff('Meteorfall Mantle'),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Meteorfall Mantle S',
  description,
  icon: iconAsset,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  upgradeHarmonies: {
    forge: harmonyCustom({
      threshold: 13,
      upgradeKey: 'conversionRequirement',
      change: -conversionRequirementReduction,
      minimumValue: minimumConversionRequirement,
      tooltip: `Reduce the required conversions by <num>${conversionRequirementReduction}</num> (minimum <num>${minimumConversionRequirement}</num>)`,
    }),
    resonance: harmonyStatUpgrade('stats_defense', 'Armour'),
    alchemical: harmonyStatUpgrade('stats_barrierMitigation', 'Barrier Effectiveness'),
    inscription: harmonyStatUpgrade('stats_celestialBoost', 'Celestial Boost'),
    enhancingEcho: harmonyStatUpgrade('stats_charisma', 'Charisma'),
  },
};

export const meteorfallMantles = [meteorfallMantle, meteorfallMantlePlus, meteorfallMantleS];
