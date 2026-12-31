import { getFlatHealth } from '../../../util/battleLengthToTTK';
import { Buff, ClothingItem, expectedArtefactPowerPerMeridian } from '../../../types';
import { harmonyStacksStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { getClothingDefense, getScaledStat } from '../../../util/entityUtils';
import { getClothingCharisma } from '../../../util/getClothingCharisma';
import { metalShard } from '../../techniques/weapon/weapon';
import buffIcon from '../../../assets/item/clothing/clothingBuffs/flowingResonance.png';
import icon from '../../../assets/item/clothing/DancingArsenal.png';
import { flow } from '../../techniques/fist/flow';

const makePerfectedBuff = (
  name: string,
  shardsPerFlow: number,
  scalingValue: number,
  maxValue: number,
): Buff => ({
  name,
  icon: buffIcon,
  tooltip: `Each time you consume <name>Flow</name>, gain {triggered.[0].buffSelf.amount} of <name>${metalShard.name}</name>. Each time you consume <name>${metalShard.name}</name>, gain {triggered.[1].buffSelf.amount} of <name>${flow.name}</name>.`,
  canStack: false,
  stats: {
    artefactpower: {
      stat: undefined,
      value: scalingValue,
      scaling: metalShard.name,
      max: {
        value: maxValue,
        stat: undefined,
      },
    },
  },
  triggeredBuffEffects: [
    {
      trigger: `spend.${flow.name}`,
      effects: [
        {
          kind: 'buffSelf',
          buff: metalShard,
          amount: {
            value: shardsPerFlow,
            stat: undefined,
          },
        },
      ],
    },
    {
      trigger: `spend.${metalShard.name}`,
      effects: [
        {
          kind: 'buffSelf',
          buff: flow,
          amount: {
            value: 1,
            stat: undefined,
            upgradeKey: 'flowStacks',
          },
        },
      ],
    },
    {
      // Dancing Weapons consume Metal Shards via `consumeSelf` (firing `consume.X`),
      // not via technique `costs` (which fires `spend.X`). Listen to both so this
      // armor responds regardless of how the Metal Shard was spent.
      trigger: `consume.${metalShard.name}`,
      effects: [
        {
          kind: 'buffSelf',
          buff: flow,
          amount: {
            value: 1,
            stat: undefined,
            upgradeKey: 'flowStacks',
          },
        },
      ],
    },
  ],
  stacks: 1,
});

const perfectedDescription =
  'An ancient tale tells of a powerful figure of the Azurite Empire. She rose to prominence very suddenly, powered by an overbearing usage of dancing weapons. Her real fame, however, came from her martial prowess as she broke taboo and additionally practiced techniques of the <name>Fist</name>, combining her footwork and weapons to be near impossible to corner and defeat. Though the sycophants of the empire sneered at such a display, it is said that Te Jinshu himself smiled upon her rise, eventually taking her into his inner circle to stand by his side.';

export const dancingArsenal: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 0.55),
  stats: {
    barrierMitigation: 7,
    maxhp: Math.floor(getFlatHealth('lifeFlourishing', 'Late') * 0.1),
    defense: getClothingDefense('lifeFlourishing', 1.3),
  },
  buffs: [
    {
      buff: makePerfectedBuff(
        'Dancing Arsenal',
        5,
        Math.floor(
          getScaledStat('lifeFlourishing', 'Late', expectedArtefactPowerPerMeridian) * 0.0065,
        ),
        getScaledStat('lifeFlourishing', 'Late', expectedArtefactPowerPerMeridian) * 0.3,
      ),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Dancing Arsenal',
  description: perfectedDescription,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};

export const dancingArsenalPlus: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 0.6),
  stats: {
    barrierMitigation: 9,
    maxhp: Math.floor(getFlatHealth('lifeFlourishing', 'Late') * 0.13),
    defense: getClothingDefense('lifeFlourishing', 1.6),
  },
  buffs: [
    {
      buff: makePerfectedBuff(
        'Dancing Arsenal+',
        5,
        Math.floor(
          getScaledStat('lifeFlourishing', 'Late', expectedArtefactPowerPerMeridian) * 0.0075,
        ),
        getScaledStat('lifeFlourishing', 'Late', expectedArtefactPowerPerMeridian) * 0.35,
      ),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Dancing Arsenal+',
  description: perfectedDescription,
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};

export const dancingArsenalS: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 0.65),
  stats: {
    barrierMitigation: 12,
    maxhp: Math.floor(getFlatHealth('lifeFlourishing', 'Late') * 0.18),
    defense: getClothingDefense('lifeFlourishing', 1.9),
  },
  buffs: [
    {
      buff: makePerfectedBuff(
        'Dancing Arsenal S',
        5,
        Math.floor(
          getScaledStat('lifeFlourishing', 'Late', expectedArtefactPowerPerMeridian) * 0.01,
        ),
        getScaledStat('lifeFlourishing', 'Late', expectedArtefactPowerPerMeridian) * 0.4,
      ),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Dancing Arsenal S',
  description: perfectedDescription,
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  upgradeHarmonies: {
    resonance: harmonyStatUpgrade('stats_defense', 'Armour'),
    forge: harmonyStacksStep('flowStacks', flow.name, 13, {
        tooltip:
          'Increase <name>Flow</name> gained when consuming <name>Metal Shard</name> by <num>{change}</num>',
      }),
    eccentricDecree: harmonyStatUpgrade('stats_maxhp', 'Max Health'),
    enhancingEcho: harmonyStatUpgrade('stats_charisma', 'Charisma'),
  },
};
