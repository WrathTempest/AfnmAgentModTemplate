import { getFlatHealth } from '../../../util/battleLengthToTTK';
import { ClothingItem } from '../../../types/item';
import { Buff } from '../../../types/buff';

import { getClothingDefense } from '../../../util/entityUtils';
import { getClothingCharisma } from '../../../util/getClothingCharisma';
import { harmonyStacksStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { flow } from '../../techniques/fist/flow';

import icon from '../../../assets/item/clothing/GoldfangGauntlets.png';

const makePerfectedBuff = (name: string, roundStartFlow: number): Buff => ({
  name,
  icon,
  canStack: false,
  stats: undefined,
  tooltip: `At the beginning of each round, gain {roundStart.buffSelf.amount} of <name>Flow</name>. Each time you deal critical damage, gain {triggered.buffSelf.amount} of <name>Flow</name>.`,
  onRoundStartEffects: [
    {
      kind: 'buffSelf',
      buff: flow,
      amount: {
        value: roundStartFlow,
        stat: undefined,
        // Tag the round-start Flow grant so a sublime harmony can scale the
        // secondary effect (#7844). Mirrors the Fist Master's Regalia and
        // Infusion Vest patterns of exposing the unique-buff value via
        // `upgradeKey`.
        upgradeKey: 'flowStacks',
      },
    },
  ],
  triggeredBuffEffects: [
    {
      trigger: 'critDamage',
      effects: [
        {
          kind: 'buffSelf',
          buff: flow,
          amount: {
            value: 1,
            stat: undefined,
            upgradeKey: 'flowCritStacks',
          },
        },
      ],
    },
  ],
  stacks: 1,
});

const perfectedDescription =
  "Over the long eons since Ying Meihua's ascension there have been few beasts said to be blessed with an attunement to the golden arts of fist. However, in her day such creatures were said to be common. The perfect conditions for an inquistive girl to study them and learn the secrets behind their shimmering power. Ever since, studying similar beasts has been a tradition for those dedicated to the fist, and the knowledge from such a study refined into new techniques to carry on Ying Meihua's legacy.";

export const goldfangGauntlets: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 1.1),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 0.6),
    maxhp: Math.floor(getFlatHealth('lifeFlourishing', 'Early') * 0.24),
    critchance: 5,
    fistBoost: 25,
  },
  buffs: [
    {
      buff: makePerfectedBuff('Goldfang Gauntlets', 2),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Goldfang Gauntlets',
  description: perfectedDescription,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};

export const goldfangGauntletsPlus: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 1.2),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 0.6),
    maxhp: Math.floor(getFlatHealth('lifeFlourishing', 'Early') * 0.27),
    critchance: 5,
    fistBoost: 30,
  },
  buffs: [
    {
      buff: makePerfectedBuff('Goldfang Gauntlets+', 3),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Goldfang Gauntlets+',
  description: perfectedDescription,
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};

export const goldfangGauntletsS: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 1.3),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 0.6),
    maxhp: Math.floor(getFlatHealth('lifeFlourishing', 'Early') * 0.3),
    critchance: 5,
    fistBoost: 35,
  },
  buffs: [
    {
      buff: makePerfectedBuff('Goldfang Gauntlets S', 4),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Goldfang Gauntlets S',
  description: perfectedDescription,
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  upgradeHarmonies: {
    alchemical: harmonyStatUpgrade('stats_defense', 'Armour'),
    forge: harmonyStatUpgrade('stats_maxhp', 'Max Health'),
    resonance: harmonyStatUpgrade('stats_critchance', 'Crit Chance', { percent: 10 }),
    inscription: harmonyStatUpgrade('stats_fistBoost', 'Fist Boost'),
    eccentricDecree: harmonyStacksStep('flowStacks', flow.name, 5, {
      tooltip:
        'Increase <name>{buff}</name> stacks gained at the beginning of each round by <num>{change}</num>',
    }),
    enhancingEcho: harmonyStacksStep('flowCritStacks', flow.name, 13, {
      tooltip:
        'Increase <name>{buff}</name> stacks gained on critical damage by <num>{change}</num>',
    }),
  },
};
