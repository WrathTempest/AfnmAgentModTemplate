import { getFlatHealth } from '../../../util/battleLengthToTTK';
import { ClothingItem, expectedPowerPerMuscle } from '../../../types';
import { Buff } from '../../../types/buff';
import { getClothingDefense, getScaledStat } from '../../../util/entityUtils';
import { getClothingCharisma } from '../../../util/getClothingCharisma';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';

import icon from '../../../assets/item/clothing/InfusionVest.png';

const perfectedEqn = 'toxicity/maxtoxicity + (toxicity/maxtoxicity >= 0.9) * 0.5';

const makePerfectedBuff = (name: string, defenseValue: number, powerValue: number): Buff => ({
  name,
  icon,
  canStack: false,
  statsTooltip: `
  Armour: {defense} based on toxicity, gaining maximum when <name>Toxicity</name> is full. Increased by <num>50%</num> when over <num>90%</num> <name>Toxicity</name>.
  <br/>
  Power: {power} based on toxicity, gaining maximum when <name>Toxicity</name> is full. Increased by <num>50%</num> when over <num>90%</num> <name>Toxicity</name>.
  `,
  stats: {
    defense: {
      value: defenseValue,
      stat: undefined,
      eqn: perfectedEqn,
      // Tag the toxicity-scaled flat armor so sublime harmonies that target the
      // unique effect (e.g. Enhancing Echo) can multiply the flat value rather
      // than the tiny base `item.stats.defense`, letting the bonus ride the
      // toxicity curve.
      upgradeKey: 'infusionArmor',
    },
    power: {
      value: powerValue,
      stat: undefined,
      eqn: perfectedEqn,
      // Tag the toxicity-scaled flat power for the same reason: the
      // Alchemical Arts / Eccentric Decree "Per 4★" hooks multiply this value
      // so the bonus scales with toxicity.
      upgradeKey: 'infusionPower',
    },
  },
  stacks: 1,
});

const perfectedDescription =
  'This vest is lined with a series of tubes that can be filled with various substances. It is said that the original design was created by the alchemist, Zhi Xing, who used it to inject himself with various concoctions to test their effects. Such experimentation eventually led to his demise, however, as he went mad from the toxicity. The resulting creature was a bloated monstrosity of fury and venom, impervious to pain and virtually unstoppable. It was only the combined forces of the Jade Serpent that brought him down, ripping away his remaining vitality with the bloom and turning him to a statue of jade that stands in the forest to this day.';

export const infusionVest: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 1.5),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 0.5),
    maxbarrier: Math.floor(getFlatHealth('lifeFlourishing', 'Early') * 0.2),
    maxtoxicity: 20,
  },
  buffs: [
    {
      buff: makePerfectedBuff(
        'Infusion Vest',
        getClothingDefense('lifeFlourishing', 1),
        getScaledStat('lifeFlourishing', 'Early', expectedPowerPerMuscle) * 0.6,
      ),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Infusion Vest',
  description: perfectedDescription,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};

export const infusionVestPlus: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 1.7),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 0.6),
    maxbarrier: Math.floor(getFlatHealth('lifeFlourishing', 'Early') * 0.3),
    maxtoxicity: 25,
  },
  buffs: [
    {
      buff: makePerfectedBuff(
        'Infusion Vest+',
        getClothingDefense('lifeFlourishing', 1.3),
        getScaledStat('lifeFlourishing', 'Early', expectedPowerPerMuscle) * 1.2,
      ),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Infusion Vest+',
  description: perfectedDescription,
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};

export const infusionVestS: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 1.9),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 0.7),
    maxbarrier: Math.floor(getFlatHealth('lifeFlourishing', 'Early') * 0.4),
    maxtoxicity: 30,
  },
  buffs: [
    {
      buff: makePerfectedBuff(
        'Infusion Vest S',
        getClothingDefense('lifeFlourishing', 1.6),
        getScaledStat('lifeFlourishing', 'Early', expectedPowerPerMuscle) * 1.6,
      ),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Infusion Vest S',
  description: perfectedDescription,
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  upgradeHarmonies: {
    resonance: harmonyStatUpgrade('stats_defense', 'Armour'),
    forge: harmonyStatUpgrade('stats_maxbarrier', 'Max Barrier'),
    inscription: harmonyStatUpgrade('stats_charisma', 'Charisma'),
    // The remaining harmonies don't get a meaningful +20% Armour on a 56k base
    // stat, so they reach the toxicity-scaled flat bonus on the unique effect
    // instead.
    enhancingEcho: harmonyStatUpgrade('infusionArmor', 'Armour', {
        tooltip:
          "Increase <name>Infusion Vest S</name>'s <name>Armour</name> by <num>{change}%</num>",
      }),
    eccentricDecree: harmonyStatUpgrade('infusionPower', 'Power', {
        tooltip:
          "Increase <name>Infusion Vest S</name>'s <name>Power</name> by <num>{change}%</num>",
      }),
  },
};
