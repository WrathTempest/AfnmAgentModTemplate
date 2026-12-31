import { getFlatHealth } from '../../../util/battleLengthToTTK';
import { ClothingItem } from '../../../types/item';
import { Buff } from '../../../types/buff';

import { getClothingDefense } from '../../../util/entityUtils';
import { getClothingCharisma } from '../../../util/getClothingCharisma';
import {
  harmonyStacksStep,
  harmonyStatStep,
  harmonyStatUpgrade,
} from '../../../util/harmonyUpgradeHelpers';
import { bloodCorruption, bloodReinforcement } from '../../techniques/blood/blood';
import { flow } from '../../techniques/fist/flow';

import icon from '../../../assets/item/clothing/BloodfistWraps.png';

const sanguineDescription =
  'There is a core connection between the fist and blood arts. Both seek to empower the body itself into a weapon, blood with its focus internally, fist with its focus on its golden sheath. Yet, despite such a link, it is rare for any item to unite both in its inscriptions. Only those who can walk the delicate balance between the forces can forge such a piece, and those who fail the attempt produce items that are more likely to tear a cultivator apart than their foes.';

const makeSanguineBuff = (name: string, flowPerCorruption: number): Buff => ({
  name,
  icon,
  canStack: false,
  stats: undefined,
  tooltip: `Each time you use a <name>Fist</name> technique, gain {triggered.[0].buffSelf.amount} of <name>${bloodCorruption.name}</name>. At the beginning of the round, gain {roundStart.buffSelf.amount} of <name>${flow.name}</name> for each stack of <name>${bloodCorruption.name}</name> you have. Each time you deal critical damage, gain <num>1</num> stack of <name>Blood Reinforcement</name> (Maximum of <num>{triggered.[1].buffSelf.condition.count}</num> per round).`,
  onRoundStartEffects: [
    {
      kind: 'buffSelf',
      buff: flow,
      amount: {
        value: flowPerCorruption,
        stat: undefined,
        scaling: bloodCorruption.name,
        upgradeKey: 'flowStacks',
      },
    },
    {
      kind: 'setState',
      key: 'bloodReinforcementMade',
      value: {
        value: 0,
        stat: undefined,
      },
    },
  ],
  triggeredBuffEffects: [
    {
      trigger: 'use.fist',
      effects: [
        {
          kind: 'buffSelf',
          buff: bloodCorruption,
          amount: {
            value: 1,
            stat: undefined,
            upgradeKey: 'corruptStacks',
          },
        },
      ],
    },
    {
      trigger: 'critDamage',
      effects: [
        {
          kind: 'buffSelf',
          condition: {
            kind: 'condition',
            condition: 'bloodReinforcementMade < count',
            count: 20,
            upgradeKey: 'bloodReinforcementCap',
          },
          buff: bloodReinforcement,
          amount: {
            value: 1,
            stat: undefined,
          },
        },
        {
          kind: 'setState',
          key: 'bloodReinforcementMade',
          value: {
            value: 1,
            stat: undefined,
            eqn: 'bloodReinforcementMade + 1',
          },
        },
      ],
    },
  ],
  stacks: 1,
});

export const bloodfistWraps: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 0.9),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 0.5),
    maxbarrier: Math.floor(getFlatHealth('lifeFlourishing', 'Early') * 0.12),
    barrierMitigation: 5,
    fistBoost: 15,
    bloodBoost: 15,
  },
  buffs: [
    {
      buff: makeSanguineBuff('Bloodfist Wraps', 1),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Bloodfist Wraps',
  description: sanguineDescription,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};

export const bloodfistWrapsPlus: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 1),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 0.5),
    maxbarrier: Math.floor(getFlatHealth('lifeFlourishing', 'Early') * 0.16),
    barrierMitigation: 7,
    fistBoost: 20,
    bloodBoost: 20,
  },
  buffs: [
    {
      buff: makeSanguineBuff('Bloodfist Wraps+', 1),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Bloodfist Wraps+',
  description: sanguineDescription,
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};

export const bloodfistWrapsS: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 1.1),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 0.5),
    maxbarrier: Math.floor(getFlatHealth('lifeFlourishing', 'Early') * 0.19),
    barrierMitigation: 10,
    fistBoost: 25,
    bloodBoost: 25,
  },
  buffs: [
    {
      buff: makeSanguineBuff('Bloodfist Wraps S', 2),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Bloodfist Wraps S',
  description: sanguineDescription,
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  upgradeHarmonies: {
    alchemical: harmonyStatUpgrade('stats_defense', 'Armour'),
    eccentricDecree: harmonyStatUpgrade('stats_maxbarrier', 'Max Barrier'),
    inscription: harmonyStacksStep('corruptStacks', bloodCorruption.name, 13, {
      tooltip: `Increase <name>${bloodCorruption.name}</name> gained each <name>Fist</name> technique used by <num>{change}</num>`,
    }),
    forge: harmonyStacksStep('flowStacks', flow.name, 8, {
      tooltip: `Increase <name>${flow.name}</name> gained per <name>${bloodCorruption.name}</name> by <num>{change}</num>`,
    }),
    enhancingEcho: harmonyStatStep(
      'bloodReinforcementCap',
      'Blood Reinforcement limit per round',
      4,
      {
        tooltip: 'Increase the maximum Blood Reinforcement gained per round by <num>{change}</num>',
      },
    ),
    resonance: harmonyStatUpgrade('stats_bloodBoost', 'Blood Boost'),
  },
};
